import os
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "agent-platform"))
import service

class DemoTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.old = service.DATA
        service.DATA = Path(self.tmp.name) / "audit.db"

    def tearDown(self):
        service.DATA = self.old
        self.tmp.cleanup()

    def test_catalog(self):
        self.assertEqual(service.agents()[0]["name"], "code-review-agent")

    def test_findings_and_audit(self):
        code = (ROOT / "samples/sample_bad.py").read_text()
        result = service.invoke("code-review-agent", code)
        self.assertEqual({f["rule"] for f in result["findings"]}, {"SEC-001", "QUAL-001"})
        self.assertEqual(service.execution(result["executionId"])["status"], "succeeded")

    def test_fixed(self):
        code = (ROOT / "samples/sample_fixed.py").read_text()
        self.assertEqual(service.invoke("code-review-agent", code)["findings"], [])

    def test_policy(self):
        with self.assertRaises(PermissionError):
            service.invoke("code-review-agent", "x=1", "unknown")

    def test_unknown_agent(self):
        with self.assertRaises(ValueError):
            service.invoke("not-found", "x=1")

    def test_empty_code(self):
        with self.assertRaises(ValueError):
            service.invoke("code-review-agent", "")

if __name__ == "__main__":
    unittest.main()
