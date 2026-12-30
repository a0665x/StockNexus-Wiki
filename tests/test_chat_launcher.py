"""Startup diagnostics distinguish missing Node from missing Codex dependencies."""
import contextlib
import io
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from scripts import chat_service as chat

class ChatLauncherTests(unittest.TestCase):
    def test_upgraded_codex_package_changes_bridge_revision_and_clears_warning(self):
        with tempfile.TemporaryDirectory() as folder,patch.object(chat,'ROOT',Path(folder)):
            root=Path(folder)
            (root/'package.json').write_text('{"dependencies":{"@openai/codex":"2.0.0"}}')
            package=root/'node_modules/@openai/codex/package.json'
            package.parent.mkdir(parents=True)
            package.write_text('{"version":"1.0.0"}')
            old=chat.module_revision()
            with contextlib.redirect_stdout(io.StringIO()) as out:
                chat.manage('status',root/'data')
            self.assertIn('@openai/codex 1.0.0',out.getvalue())
            self.assertIn('./run.sh chat setup',out.getvalue())
            package.write_text('{"version":"2.0.0"}')
            self.assertNotEqual(old,chat.module_revision())
            with contextlib.redirect_stdout(io.StringIO()) as out:
                chat.manage('status',root/'data')
            self.assertNotIn('version mismatch',out.getvalue())

    def test_installed_node_missing_dependencies_gives_setup_command(self):
        with tempfile.TemporaryDirectory() as folder,patch.object(chat,'ROOT',Path(folder)),patch.object(chat.shutil,'which',return_value='/node'),patch.object(chat.subprocess,'check_output',return_value='v22.19.0'):
            node,error=chat.prerequisites()
            self.assertEqual(node,'/node');self.assertIn('dependencies are missing',error);self.assertIn('./run.sh chat setup',error)
            self.assertNotIn('Install/activate Node',error)

    def test_missing_and_old_node_have_distinct_diagnostics(self):
        with patch.object(chat.shutil,'which',return_value=None):self.assertIn('not on PATH',chat.prerequisites()[1])
        with patch.object(chat.shutil,'which',return_value='/node'),patch.object(chat.subprocess,'check_output',return_value='v18.20.0'):
            self.assertIn('too old',chat.prerequisites()[1])

    def test_ready_dependencies_do_not_start_process_when_reading_status(self):
        with tempfile.TemporaryDirectory() as folder,patch.object(chat,'ROOT',Path(folder)),patch.object(chat.shutil,'which',return_value='/node'),patch.object(chat.subprocess,'check_output',return_value='v22.19.0'),patch.object(chat.subprocess,'Popen') as spawn,contextlib.redirect_stdout(io.StringIO()) as out:
            for name in ('@openai/codex-sdk','@openai/codex','@modelcontextprotocol/sdk'):(Path(folder)/'node_modules'/name).mkdir(parents=True)
            self.assertIsNone(chat.prerequisites()[1]);chat.manage('status',Path(folder)/'data')
            self.assertIn('Dependencies ready',out.getvalue());self.assertIn('codex login status',out.getvalue());spawn.assert_not_called()

if __name__=='__main__':unittest.main()
