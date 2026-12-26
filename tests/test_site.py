import pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
url = lambda p: (root / p).as_uri()
shots = root / "screenshots"; shots.mkdir(exist_ok=True)
results = []
def check(name, ok):
    results.append((name, bool(ok))); print("PASS" if ok else "FAIL", name)

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(); errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url("home.html"))
    page.click("text=Save result"); check("Empty form is rejected", page.is_visible("#message"))
    page.fill("#name", "Test Student"); page.fill("#reg", "TEST001")
    marks = page.locator(".subject-mark")
    for i, m in enumerate([95, 85, 75, 65, 55]): marks.nth(i).fill(str(m))
    check("Total 375, 75.00%, grade A", [page.inner_text(s) for s in ("#total", "#percent", "#grade")] == ["375", "75.00%", "A"])
    marks.nth(0).fill("101"); check("Mark above 100 blocks result", page.inner_text("#grade") == "-")
    marks.nth(0).fill("49"); check("One mark below 50 fails", page.inner_text("#grade") == "U")
    marks.nth(0).fill("95"); page.click("text=Save result")
    check("Result saved to table", "TEST001" in page.inner_text("#records"))
    page.reload(); check("Result persists after reload", "TEST001" in page.inner_text("#records"))
    page.fill("#search", "zzz"); check("Search filters records", "No result matches" in page.inner_text("#records"))
    page.fill("#search", "")
    page.click("#addSubject"); check("Add subject", marks.count() == 6)
    page.locator(".subject .btn-close").last.click(); check("Remove subject", marks.count() == 5)
    page.click("#records button"); check("Delete one record", "TEST001" not in page.inner_text("#records"))
    page.click("text=Delete all results"); page.wait_for_selector("#clearAll", state="visible")
    page.click("#clearAll"); page.wait_for_selector("#clearModal", state="hidden")
    check("Delete-all modal works", "No saved results" in page.inner_text("#records"))
    page.click("nav >> text=About"); check("Nav to About", page.url.endswith("about.html"))
    page.click(".carousel-control-next"); page.wait_for_timeout(900)
    check("Carousel advances", "Check" in page.inner_text(".carousel-item.active"))
    page.click("nav >> text=Feedback"); page.click("text=Save feedback")
    check("Empty feedback rejected", "name" in page.inner_text("#fbAlert"))
    page.fill("#fbName", "Tester"); page.fill("#fbEmail", "bad"); page.fill("#fbText", "<b>Works well for me</b>")
    page.click("text=Save feedback"); check("Bad email rejected", "email" in page.inner_text("#fbAlert"))
    page.fill("#fbEmail", "a@example.com"); page.click("text=Save feedback")
    check("Feedback saved as plain text", "<b>" in page.inner_text("#fbList"))
    page.click("#fbList button"); check("Feedback deleted", "No feedback" in page.inner_text("#fbList"))
    for device, w, h in [("mobile", 375, 812), ("tablet", 768, 1024), ("desktop", 1366, 768)]:
        page.set_viewport_size({"width": w, "height": h})
        for name in ["home", "about", "contact"]:
            page.goto(url(name + ".html"))
            check(f"{name} {device}: no sideways scroll", page.evaluate("document.documentElement.scrollWidth <= innerWidth"))
            page.screenshot(path=str(shots / f"{name}-{device}.png"), full_page=True)
    page.set_viewport_size({"width": 375, "height": 812}); page.goto(url("home.html"))
    page.click(".navbar-toggler"); page.wait_for_selector("text=About", state="visible"); check("Mobile menu opens", True)
    check("No JavaScript errors", not errors)
    browser.close()
(root / "documentation/test-results.txt").write_text("".join(f"{'PASS' if ok else 'FAIL'}  {n}\n" for n, ok in results))
raise SystemExit(0 if all(ok for _, ok in results) else 1)
