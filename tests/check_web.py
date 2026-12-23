"""对本地 web 目录进行浏览器回归测试。无需外部网站或实际设备。"""
import argparse
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import Error, expect, sync_playwright

HERE = Path(__file__).resolve().parent
ORIGIN = "https://seat.test"
TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mp3": "audio/mpeg",
    ".webp": "image/webp",
}


def check(value, expected, label):
    if value != expected:
        raise AssertionError(f"{label} 期望 {expected!r}，实际 {value!r}")


def open_page(browser, web, unsupported=False):
    context = browser.new_context(viewport={"width": 1050, "height": 820},
                                  service_workers="block")
    problems = []

    def static(route):
        # 仅向测试页提供根目录里的网页资源，其他请求全部阻止。
        req = route.request
        url = urlsplit(req.url)
        name = url.path.lstrip("/") or "index.html"
        file = (web / name).resolve()
        if (f"{url.scheme}://{url.netloc}" != ORIGIN or req.method != "GET"
                or file.parent != web or file.suffix not in TYPES or not file.is_file()):
            problems.append(f"意外请求 {req.method} {url.netloc}{url.path}")
            return route.abort()
        route.fulfill(path=file, content_type=TYPES[file.suffix])

    context.route("**/*", static)
    context.add_init_script(path=HERE / "virtual-seat.js")
    page = context.new_page()
    page.set_default_timeout(8000)
    page.on("pageerror", lambda err: problems.append(str(err)))
    page.goto(ORIGIN + ("/?unsupported=1" if unsupported else "/"))
    check(page.evaluate("window.testSeat?.installed"), True, "虚拟设备安装失败，停止测试")
    page.wait_for_function("document.body.dataset.status === 'ok'")
    check(page.evaluate("testSeat.requests"), [], "未经点击的设备请求")
    return page, problems


def finish(page, problems):
    check(page.evaluate("testSeat.errors"), [], "模拟设备报错")
    check(problems, [], "浏览器报错")
    page.context.close()


def follow(browser, web):
    page, errors = open_page(browser, web, unsupported=True)
    ui = page.locator("main")
    panel = page.locator("#seat-panel")
    ui.locator("#challenge").click()
    expect(panel.locator("#usb")).to_be_disabled()
    expect(panel.locator("#ble")).to_be_disabled()
    expect(panel.locator("#support")).to_be_visible()
    panel.locator("#back").click()
    ui.locator("#monitor").click()
    expect(ui.locator("#source")).to_have_text("动画示范")
    ui.locator("#return").click()
    ui.locator("#follow").click()
    expect(ui.locator("#playMode")).to_contain_text("不计分")
    page.wait_for_function("document.querySelector('audio').currentTime > .25")
    duration = page.evaluate("document.querySelector('audio').duration")
    if abs(duration - 120) > .25:
        raise AssertionError(f"跟练音轨长度为 {duration} 秒")
    ui.locator("#pause").click()
    check(page.evaluate("document.querySelector('audio').paused"), True, "暂停")
    ui.locator("#resume").click()
    page.wait_for_function("!document.querySelector('audio').paused")
    ui.locator("#return").click()
    check(page.evaluate("testSeat.requests"), [], "跟练请求硬件")
    finish(page, errors)
    print("通过 · 无设备跟练、音乐、暂停继续、菊花示范及不支持硬件的浏览器", flush=True)


def hardware(browser, web, kind):
    page, errors = open_page(browser, web)
    is_usb = kind == "usb"
    ui = page.locator("main")
    panel = page.locator("#seat-panel")
    sensor = "D" if is_usb else "A"
    run = page.evaluate

    def connect():
        panel.locator("#" + kind).click()
        expect(panel.locator("#off")).to_be_visible()
        run("testSeat.frames(12, false)")
        expect(panel.locator("#begin")).to_be_enabled()
        run("testSeat.rejected()")

    def calibrate(valid):
        panel.locator("#begin").click()
        check(run("ok => testSeat.calibrate(ok)", valid), valid, "校准判定")

    def enter():
        run("testSeat.frames(12, false)")
        ui.locator("#challenge").click()
        expect(ui.locator("#playMode")).to_contain_text("坐垫挑战")
        page.wait_for_function("!document.querySelector('audio').paused")

    ui.locator("#challenge").click()
    panel.locator("#" + sensor).click()
    run("testSeat.cancelNext = true")
    panel.locator("#" + kind).click()
    expect(panel.locator("#msg")).to_contain_text("未选择设备")
    connect()
    calibrate(False)
    expect(panel.locator("#msg")).to_contain_text("暂不计分")
    calibrate(True)
    panel.locator("#back").click()

    ui.locator("#monitor").click()
    expect(ui.locator("#source")).to_have_text("实时开关" if is_usb else "相对压力")
    run("testSeat.frames(15, false)")
    expect(ui.locator("#reading")).to_have_text("松开" if is_usb else "0%")
    page.wait_for_function("testSeat.petals() > 15000")
    opened = run("testSeat.petals()")
    if not is_usb:
        run("testSeat.frames(12, false, 2350)")
        expect(ui.locator("#reading")).to_have_text("50%")
    run("testSeat.frames(12, true)")
    expect(ui.locator("#reading")).to_have_text("按下" if is_usb else "100%")
    page.wait_for_function("openSize => testSeat.petals() < openSize * .5", arg=opened)
    run("testSeat.frames(12, false)")
    page.wait_for_function("openSize => testSeat.petals() > openSize * .9", arg=opened)
    ui.locator("#return").click()

    enter()
    run("testSeat.lose()")
    expect(ui.locator("#resume")).to_have_text("重新连接")
    check(run("document.querySelector('audio').paused"), True, "断连暂停")
    check(run("SeatPad.ready"), False, "断连清除校准")
    ui.locator("#resume").click()
    connect()
    calibrate(True)
    panel.locator("#back").click()
    run("testSeat.frames(15, false);")
    run("testSeat.frames(8, true)")
    ui.locator("#resume").click()
    expect(ui.locator("#why")).to_contain_text("请先松开")
    run("testSeat.frames(12, false)")
    ui.locator("#resume").click()
    page.wait_for_function("!document.querySelector('audio').paused")
    ui.locator("#return").click()

    check(run("Rhythm.notes.length"), 10, "跟练谱面长度")
    check(run("Rush.notes.length"), 60, "挑战谱面长度")
    check(run("Rush.goal"), 45, "通关门槛")
    check(run("Rush.tempo"), [156, 168, 180], "挑战速度")
    for count in (44, 45, 60):
        enter()
        run("n => testSeat.round(n)", count)
        expect(ui.locator("#count")).to_have_text(f"{count:02}")
        expect(ui.locator("#playTitle")).to_have_text("挑战通关" if count >= 45 else "挑战结束")
        expect(ui.locator("#bpm")).to_have_text("60" if count == 60 else "00")
        ui.locator("#return").click()

    ui.locator("#monitor").click()
    run("testSeat.stall()")
    expect(ui.locator("#source")).to_have_text("信号中断")
    check(run("SeatPad.connected"), False, "超时断连")
    ui.locator("#return").click()
    ui.locator("#connect").click()
    connect()
    panel.locator("#off").click()
    expect(panel.locator("#" + kind)).to_be_visible()
    check(run("testSeat.requests"), [kind] * 4, "连接次数")
    check(run("testSeat.closed"), 3 if is_usb else 2, "主动清理连接")
    finish(page, errors)
    print(f"通过 · {kind.upper()} 校准、花瓣、断连重连、超时和 44、45、60 组计分", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--web", type=Path, default=HERE.parent / "web")
    parser.add_argument("--browser", choices=["auto", "msedge", "chrome", "chromium"],
                        default="auto")
    args = parser.parse_args()
    web = args.web.resolve()
    if not (web / "index.html").is_file():
        parser.error("找不到游戏首页，请用 --web 指定网页目录。")
    with sync_playwright() as pw:
        options = ["msedge", "chrome", "chromium"] if args.browser == "auto" else [args.browser]
        for name in options:
            try:
                browser = pw.chromium.launch(
                    channel=None if name == "chromium" else name, headless=True,
                    args=["--mute-audio", "--disable-background-networking"],
                )
                break
            except Error:
                if name == options[-1]:
                    raise SystemExit("无法启动浏览器。请运行 python -m playwright install chromium。")
        print(f"浏览器 · {name} {browser.version}", flush=True)
        try:
            follow(browser, web)
            for kind in ("usb", "ble"):
                hardware(browser, web, kind)
        finally:
            browser.close()


if __name__ == "__main__":
    main()

