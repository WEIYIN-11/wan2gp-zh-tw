# wan2gp-zh-tw — Traditional Chinese UI for WanGP（WanGP 繁體中文介面）

A WanGP extension plugin that shows the interface in Traditional Chinese (Taiwan): the main tabs, Configuration, and the Showrunner app.
It changes no WanGP file: it only adds a script through the plugin API (`add_custom_js`). Disable the plugin and the interface is English again.

WanGP 的繁體中文介面外掛：主畫面、設定頁與 Showrunner（AI 導演）都會換成台灣繁體中文。
不改 WanGP 任何原始檔，只透過官方外掛介面加一段腳本；停用外掛就回到英文。

## Install 安裝

In WanGP: **Apps & PlugIn Manager** → find *Traditional Chinese UI (繁體中文介面)* → Install, then enable it and restart.
Or by hand:

```
cd <WanGP>/plugins
git clone https://github.com/WEIYIN-11/wan2gp-zh-tw
```

then enable it in **Apps & PlugIn Manager** and restart WanGP.

在 WanGP 的「Apps & PlugIn Manager」找到 *Traditional Chinese UI (繁體中文介面)* 安裝並啟用，重新啟動 WanGP 即可。

## How it works 運作方式

- `zh_tw.json` maps English interface strings to Chinese. `{*}` stands for a value filled in at run time (a number, a name, an icon), e.g. `"{*} shots · {*}"` → `"{*} 個鏡頭 · {*}"`.
- `translate.js` replaces a text node only when its whole text matches an entry, so prompts, file names and anything typed in a field are never touched. It follows the page as it changes, and same-origin iframes such as Showrunner.
- Strings not in the dictionary stay in English. Long help texts and guides are not translated.

## Updating the dictionary 更新字典

- `tools/harvest.js`: paste in the browser console on a WanGP page (plugin disabled) to copy the English strings on screen.
- `tools/extract_showrunner_strings.py`: lists the strings in Showrunner's source, including those of dialogs and messages not on screen.

Add the new strings to `zh_tw.json`, keeping the terms used there (shot 鏡頭, take 鏡次, storyboard 分鏡表, prompt 提示詞, …).

## License

MIT
