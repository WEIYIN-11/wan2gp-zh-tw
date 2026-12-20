import json
from pathlib import Path

from shared.utils.plugins import WAN2GPPlugin

HERE = Path(__file__).parent


class TraditionalChinesePlugin(WAN2GPPlugin):
    """Shows WanGP's interface in Traditional Chinese (Taiwan). Disable the plugin to get English back."""

    def setup_ui(self):
        try:
            dictionary = json.loads((HERE / "zh_tw.json").read_text(encoding="utf-8"))
            script = (HERE / "translate.js").read_text(encoding="utf-8")
        except (OSError, ValueError) as error:
            print(f"[wan2gp-zh-tw] translation not loaded: {error}")
            return
        # </ would end the inline <script> the JS is placed in.
        payload = json.dumps(dictionary, ensure_ascii=False).replace("</", "<\\/")
        self.add_custom_js(script.replace("__WANGP_ZH_TW_DICT__", payload))
