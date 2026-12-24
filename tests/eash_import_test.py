from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
from tools.eash_import import ingest, segment
import unittest


class ImportTest(unittest.TestCase):
    def test_key(self):
        q = list(segment('1. Two plus two? A. 3 B. 4\n2) Name it.', 4, {'1':'4'}))
        self.assertEqual(q[0]['options'], ['3','4'])
        self.assertEqual(q[0]['key'], '4')
        self.assertFalse(q[0]['verified'])
        self.assertIsNone(q[1]['key'])

    def test_scan(self):
        with TemporaryDirectory() as tmp:
            path = Path(tmp) / 'page.pdf'
            Image.new('RGB',(80,120),'white').save(path)
            args = (path, Path(tmp), 'https://eec.mn/tasks', 0, {})
            with self.assertRaises(ValueError):
                ingest(*args, False)
            self.assertEqual(ingest(*args, True)['ocr'], [1])
            with self.assertRaises(FileExistsError):
                ingest(*args, True)
            path.write_bytes(b'fake')
            with self.assertRaises(ValueError):
                ingest(*args, True)


if __name__ == '__main__':
    unittest.main()
