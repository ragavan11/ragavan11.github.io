"""Check local assets, section anchors and configured repository cards."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import json
import subprocess


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.refs, self.keys = set(), set(), set()

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, attrs['id']
            self.ids.add(attrs['id'])
        if 'data-repo' in attrs:
            self.keys.add(attrs['data-repo'])
        for key in ['src', 'href']:
            if not attrs.get(key):
                continue
            url = urlsplit(attrs[key])
            if url.scheme or url.netloc:
                continue
            if url.path:
                assert Path(url.path).is_file(), url.path
            if url.fragment:
                self.refs.add(url.fragment)


page = Links()
page.feed(Path("index.html").read_text(encoding="utf-8"))
config = json.loads(subprocess.check_output([
    "node", "-e", 'global.window={};require("./js/config.js");console.log(JSON.stringify(window.PORTFOLIO_CONFIG))'
]))
assert page.keys == set(config["repos"])
assert not page.refs - page.ids
for gallery in config["galleries"].values():
    for image, caption in gallery:
        assert Path(image).is_file() and caption, image
print("Portfolio links and gallery assets checked")
