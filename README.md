<div style="gap: 20px;">
  <img src="images/image1.png" alt="AutoRefresher pop-up menu" style="width: 300px; height: auto;">
  <div>
    <h2>AutoRefresher</h2>
    <p>I wrote this plug-in to deal with some issues I have with my Grafana kiosk monitor. Every night, the server running Grafana has to power off briefly for backups. Occasionally, this leaves a “Server Not Found” screen on display the next morning.</p>
    <p>The server is in an inconvenient place, so correcting the issue with a mouse and keyboard is an annoyance, and rebooting it every day seemed wasteful (and was bad for uptime). AutoRefresher monitors tabs and reloads a page at a set interval if it fails to load until it loads successfully. Useful if you have scheduled reboots, or a flaky connection disrupting your kiosks!</p>
  </div>
</div>

# Installing (Firefox Developer Edition)

It's not on the extension store yet - you need to be using Firefox Devleoper Edition and have to zip it up and install it yourself:

```bash
zip -r autorefresher.xpi *
```

Disable `xpinstall.signatures.required` in `about:config` and then drag and drop the `.xpi` file onto a new firefox window. It should then prompt you to install it.