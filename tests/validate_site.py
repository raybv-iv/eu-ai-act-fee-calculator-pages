import json
import re
import unittest
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"

ALLOWED_EMAILS = {
    "290066404+raybv-iv@users.noreply.github.com",
    "290066404+raybv-iv@users.noreply.github.com",
}


class HtmlAuditParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tables = 0
        self.json_ld_blocks = []
        self._in_json_ld = False
        self._buf = []
        self.links = []

    def handle_starttag(self, tag, attrs):
        attr_map = dict(attrs)
        if tag == "table":
            self.tables += 1
        elif tag == "a" and "href" in attr_map:
            self.links.append(attr_map["href"])
        elif tag == "script" and attr_map.get("type") == "application/ld+json":
            self._in_json_ld = True
            self._buf = []

    def handle_data(self, data):
        if self._in_json_ld:
            self._buf.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self._in_json_ld:
            self._in_json_ld = False
            self.json_ld_blocks.append("".join(self._buf))


class TestArchive1Validation(unittest.TestCase):
    def test_dual_hosting_configs(self):
        wrangler_path = ROOT / "wrangler.jsonc"
        self.assertTrue(wrangler_path.exists(), "wrangler.jsonc missing")
        raw = re.sub(r"^\s*//.*$", "", wrangler_path.read_text("utf-8"), flags=re.MULTILINE)
        cfg = json.loads(raw)
        self.assertIn("public", cfg.get("pages_build_output_dir", ""))

        gh_workflow = ROOT / ".github" / "workflows" / "pages.yml"
        self.assertTrue(gh_workflow.exists(), "GitHub Pages workflow missing")
        wf_text = gh_workflow.read_text("utf-8")
        self.assertIn("actions/upload-pages-artifact", wf_text)
        self.assertIn("./public", wf_text)
        self.assertIn("npm test", wf_text)

    def test_html_json_ld_tables_and_conversion_links(self):
        index_html = (PUBLIC / "index.html").read_text("utf-8")
        parser = HtmlAuditParser()
        parser.feed(index_html)

        self.assertGreaterEqual(parser.tables, 4, "Expected at least 4 factual/comparison HTML tables")
        self.assertGreaterEqual(len(parser.json_ld_blocks), 1, "Missing JSON-LD block")

        ld = json.loads(parser.json_ld_blocks[0])
        graph_types = {node.get("@type") for node in ld.get("@graph", [])}
        self.assertIn("WebApplication", graph_types)
        self.assertIn("FAQPage", graph_types)
        self.assertIn("Organization", graph_types)

        required_links = [
            "https://x402-edgar-fda-mcp.rbviv-x402.workers.dev",
            "https://apify.com/rbviv-systems/sec-edgar-openfda-mcp",
            "https://huggingface.co/datasets/RBVIV/sec-fda-grounded-eval-benchmark",
            "https://github.com/raybv-iv",
        ]
        for link in required_links:
            self.assertIn(link, parser.links, f"Missing required link: {link}")

    def test_public_studio_identity_allowlist_and_zero_placeholders(self):
        placeholder_patterns = [
            r"\[TBD\]",
            r"\[Insert\s+",
            r"Lorem\s+ipsum",
            r"TODO:",
            r"FIXME:",
        ]
        email_regex = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")

        for path in [x for x in ROOT.rglob("*") if ".git" not in x.parts]:
            if not path.is_file() or "__pycache__" in path.parts or path.suffix == ".pyc" or path.name == "validate_site.py":
                continue
            text = path.read_text("utf-8", errors="ignore")
            for pat in placeholder_patterns:
                self.assertIsNone(
                    re.search(pat, text, flags=re.IGNORECASE),
                    f"Forbidden placeholder '{pat}' matched in {path}",
                )
            for found_email in email_regex.findall(text):
                self.assertIn(
                    found_email,
                    ALLOWED_EMAILS,
                    f"Non-studio email '{found_email}' found in {path}",
                )

        pkg = json.loads((ROOT / "package.json").read_text("utf-8"))
        self.assertEqual(
            pkg["author"],
            "RBVIV Systems <290066404+raybv-iv@users.noreply.github.com>",
        )


if __name__ == "__main__":
    unittest.main()
