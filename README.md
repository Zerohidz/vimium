# Z Vimium

Vimium is a browser extension that provides keyboard-based navigation and control of the web in the
spirit of the Vim editor.

[Watch the demo video](https://www.youtube.com/watch?v=t67Sn0RGK54).

Load Z Vimium from source using the [installation instructions](CONTRIBUTING.md#installing-from-source).

**Upstream Vimium store listings:**

* Chrome:
  [Chrome web store](https://chromewebstore.google.com/detail/vimium/dbepggeogbaibhgnhhndojpepiihcmeb)
* Edge:
  [Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/vimium/djmieaghokpkpjfbpelnlkfgfjapaopa)
* Firefox: [Firefox Add-ons](https://addons.mozilla.org/en-GB/firefox/addon/vimium-ff/)

Vimium's Options page can be reached via a link on the help dialog (`g:` on Turkish Q) or via the
button next to Vimium on the extension pages of Chrome and Edge (`chrome://extensions`), or Firefox
(`about:addons`).

## Keyboard Bindings

Modifier keys are specified as `<c-x>`, `<m-x>`, and `<a-x>` for ctrl+x, meta+x, and alt+x
respectively. For shift+x and ctrl-shift-x, just type `X` and `<c-X>`. See the next section for how
to customize these bindings.

Once you have Vimium installed, type `g:` on Turkish Q to see the list of key bindings.

Navigating the current page:

    g?      show the help dialog (g: on Turkish Q)
    h       scroll left
    j       scroll down
    k       scroll up
    l       scroll right
    gg      scroll to top of the page
    G       scroll to bottom of the page
    d       scroll down half a page
    u       scroll up half a page
    f       open a link in the current tab
    F       open a link in a new tab
    r       reload
    gs      view source
    i       enter insert mode -- all commands will be ignored until you hit Esc to exit
    yy      copy the current url to the clipboard
    yf      copy a link url to the clipboard
    gf      cycle forward to the next frame
    gF      focus the main/top frame

Navigating to new pages:

    o       Open URL, bookmark, or history entry
    O       Open URL, bookmark, history entry in a new tab
    b       Open bookmark
    B       Open bookmark in a new tab

Using find:

    /       enter find mode
              -- type your search query and hit enter to search, or Esc to cancel
    n       cycle forward to the next find match
    N       cycle backward to the previous find match

For advanced usage, see [regular expressions](https://github.com/philc/vimium/wiki/Find-Mode) on the
wiki.

Navigating your history:

    H       go back in history
    L       go forward in history

Manipulating tabs:

    J, gT   go one tab left
    K, gt   go one tab right
    g0      go to the first tab. Use ng0 to go to n-th tab
    g$      go to the last tab
    ^       visit the previously-visited tab
    t       create tab
    yt      duplicate current tab
    x       close current tab
    X       restore closed tab (i.e. unwind the 'x' command)
    T       search through your open tabs
    W       move current tab to new window
    <a-p>   pin/unpin current tab

Using marks:

    ma, mA  set local mark "a" (global mark "A")
    `a, `A  jump to local mark "a" (global mark "A")
    ``      jump back to the position before the previous jump
              -- that is, before the previous gg, G, n, N, / or `a

Additional advanced browsing commands:

    ]], [[  Follow the link labeled 'next' or '>' ('previous' or '<')
              - helpful for browsing paginated sites
    <a-f>   open multiple links in a new tab
    gi      focus the first (or n-th) text input box on the page. Use <tab> to cycle through options.
    gu      go up one level in the URL hierarchy
    gU      go up to root of the URL hierarchy
    ge      edit the current URL
    gE      edit the current URL and open in a new tab
    zH      scroll all the way left
    zL      scroll all the way right
    v       enter visual mode; use p/P to paste-and-go, use y to yank
    V       enter visual line mode
    R       Hard reload the page (skip the cache)

Vimium supports command repetition so, for example, hitting `5t` will open 5 tabs in rapid
succession. `<Esc>` (or `<c-[>`) will clear any partial commands in the queue and will also exit
insert and find modes.

## Turkish Q keyboard (Türkçe Q)

Turkish Q shortcuts are active by default. `.` searches forward, `:` searches backward, and `g:`
opens Help. `ı` enters Insert mode, `ğğ` / `üü` follow previous / next links, and `Ctrl+ğ` works like
Vim's `Ctrl+[` (Escape). `Ctrl+d` and `Ctrl+u` scroll half a page and `Space y p` copies the current
URL. `n` follows the last search's direction and `N` goes the other way.

Enable **Ignore keyboard layout** to use physical US QWERTY keys. You can still override individual
keys under **Custom key mappings**. Text fields and search queries take the characters you type.

While the Find box is focused, `Ctrl+x` switches between literal text and regex for the current
search. The HUD shows **Regex** when regex is active.

## Jira issue shortcuts

Press `gm` for MGM or `gM` (`g`, then Shift+M) for MOS. Enter opens the issue in a new tab. For MGM,
enter the last three digits. With the default prefix `66`, `248` opens `MGM-66248` and `7` opens
`MGM-66007`. For MOS, enter the full number or paste the issue key. `12345` and `MOS-12345` both
open `MOS-12345`.

In the MGM panel, press `Alt+p` to edit the prefix and Enter to save it to the local browser profile.

This fork includes a new tab page with web search through the browser’s default search engine. Press
`Esc` to leave the page’s search field, then `gm` or `gM` to open the corresponding Jira panel.

## Custom Key Mappings

You may remap or unmap any of the default key bindings in the "Custom key mappings" on the options
page.

Enter one of the following key mapping statements per line:

* `map key command`: Maps a key to a Vimium command. Overrides Chrome's default behavior for that
  key, if any.
* `unmap key`: Unmaps a key and restores Chrome's default behavior (if any).
* `unmapAll`: Unmaps all bindings. This is useful if you want to completely wipe Vimium's defaults
  and start from scratch with your own setup.

Examples:

* `map <c-d> scrollFullPageDown` makes ctrl+d scroll one full page instead of half a page.
* `map r reload hard` maps the r key to reloading the page, and also includes the "hard" option to
  hard-reload the page.
* `unmap <c-d>` removes any mapping for ctrl+d and restores Chrome's default behavior.
* `unmap r` removes any mapping for the r key.

See the [docs](https://vimium.github.io/commands/) for every Vimium command and its options.

You can add comments to key mappings by starting a line with `"` or `#`.

The following special keys are available for mapping:

* `<c-*>`, `<a-*>`, `<s-*>`, `<m-*>` for ctrl, alt, shift, and meta (command on Mac) respectively
  with any key. Replace `*` with the key of choice.
* `<left>`, `<right>`, `<up>`, `<down>` for the arrow keys.
* `<f1>` through `<f12>` for the function keys.
* `<space>` for the space key.
* `<tab>`, `<enter>`, `<delete>`, `<backspace>`, `<insert>`, `<home>` and `<end>` for the
  corresponding non-printable keys.

Shifts are automatically detected so, for example, `<c-&>` corresponds to ctrl+shift+7 on an English
keyboard.

## How to allow Vimium to work on new tab pages

* Vimium will work on new tab pages which are opened with Vimium's `createTab` command (mapped to
  `t` by default).
* To have Vimium work on <em>all</em> new tab pages opened by the browser (e.g. via `cmd-t` or
  `ctrl-t` shortcuts), a companion
  [Vimium New Tab Page extension](https://github.com/philc/vimium-new-tab/) is required.
* Once that is installed, all new tabs will open a blank Vimium new tab page.

## More documentation

* [FAQ](https://github.com/philc/vimium/wiki/FAQ)
* [Command listing](https://vimium.github.io/commands/)
* [Vimium's GitHub wiki](https://github.com/philc/vimium/wiki): documentation for the more advanced
  features.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## Release Notes

See [CHANGELOG](CHANGELOG.md) for the major changes in each release.

## License

Copyright (c) Phil Crosby, Ilya Sukhar. See [MIT-LICENSE.txt](MIT-LICENSE.txt) for details.
