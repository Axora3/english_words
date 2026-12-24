"""Local review queue. Never write files into the public app shell."""
import argparse
import hashlib
import json
import re
from pathlib import Path
from urllib.parse import urlsplit
import pypdfium2 as pdfium


def segment(text, page, keys):
    for piece in re.split(r'(?m)(?=^\d{1,3}[.)]\s)', text.strip()):
        match = re.match(r'^(\d{1,3})[.)]\s+(.+)', piece, re.S)
        if not match:
            continue
        n, body = match.groups()
        parts = re.split(r'(?:^|\s+)[A-EАБВГД][.)]\s+', body.strip())
        options = [v.strip() for v in parts[1:]]
        yield dict(n=int(n), page=page, text=parts[0].strip(), options=options,
                   kind='single' if options else 'short', key=keys.get(n),
                   points=None, verified=False)


def ingest(path, dest, source, subject, keys, rights):
    url = urlsplit(source)
    if not rights or url.scheme != 'https' or not url.hostname or url.username or url.password:
        raise ValueError('Permission and HTTPS attribution required')
    if path.suffix.lower() != '.pdf' or path.stat().st_size > 20_000_000:
        raise ValueError('Expected PDF up to 20 MB')
    data = path.read_bytes()
    if not data.startswith(b'%PDF-') or b'%%EOF' not in data[-1024:]:
        raise ValueError('Invalid PDF')
    digest = hashlib.sha256(data).hexdigest()
    folder = dest / digest
    with pdfium.PdfDocument(data) as pdf:
        if not 1 <= len(pdf) <= 100:
            raise ValueError('Invalid page count')
        folder.mkdir(parents=True, exist_ok=False)
        questions, scans = [], []
        for number, page in enumerate(pdf, 1):
            text = page.get_textpage().get_text_bounded().replace('\r', '')
            if len(text.strip()) < 12:
                scans.append(number)
            questions.extend(segment(text, number, keys))
            (folder / f'{number}.txt').write_text(text, encoding='utf8')
            scale = 1600 / max(page.get_size())
            page.render(scale=scale).to_pil().save(folder / f'{number}.webp', quality=87)
        record = dict(title=path.stem, subject=subject, source=source, sha256=digest,
                      pages=len(pdf), ocr=scans, questions=questions, status='NEEDS_REVIEW')
        (folder / 'draft.json').write_text(json.dumps(record, ensure_ascii=False, indent=2), encoding='utf8')
    return record


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('file', type=Path)
    cli.add_argument('source')
    cli.add_argument('subject', type=int, choices=range(11))
    cli.add_argument('--keys', type=Path)
    cli.add_argument('--authorized', action='store_true')
    cli.add_argument('--output', type=Path, required=True)
    args = cli.parse_args()
    keys = json.loads(args.keys.read_text(encoding='utf8')) if args.keys else {}
    print(ingest(args.file, args.output, args.source, args.subject, keys, args.authorized)['sha256'])
