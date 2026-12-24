let disconnect;
function mount() {
    const page = document.querySelector(".press");
    if (!page || page.dataset.mounted) return;
    disconnect?.();
    page.dataset.mounted = "true";
    const controller = new AbortController();
    const options = { signal: controller.signal };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const now = new Date();

    const journalDate = page.querySelector("[data-journal-date]");

    if (journalDate) {
        const formatter = new Intl.DateTimeFormat("en-US", {
            timeZone: "Asia/Tokyo",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            weekday: "short",
        });

        const parts = Object.fromEntries(
            formatter.formatToParts(now).map(({ type, value }) => [type, value])
        );

        const date = `${parts.year}-${parts.month}-${parts.day}`;
        journalDate.dateTime = date;
        journalDate.textContent = `${date} ${parts.weekday}.`;
    }
    const yearMonth = new Intl.DateTimeFormat("en", {
        year: "numeric", month: "2-digit", timeZone: "Asia/Tokyo",
    }).formatToParts(now);
    const part = name => yearMonth.find(value => value.type === name).value;
    const prefix = part("year") + "-" + part("month");
    page.querySelector("[data-month]").textContent = now.toLocaleDateString("en-US", {
        month: "long", year: "numeric", timeZone: "Asia/Tokyo",
    }).toUpperCase();
    const dates = JSON.parse(page.dataset.dates);
    const counters = [...page.querySelectorAll("[data-count]")].map(el => ({
        el, total: dates[el.dataset.count].filter(date => date.startsWith(prefix)).length,
    }));
    for (const { el } of counters) {
        el.textContent = "+?";
    }
    let countFrame;
    const visibleRatio = 0.75;
    const delayMs = 300;
    const msPerCount = 85;

    const observer = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio < visibleRatio) return;
        observer.disconnect();

        const start = performance.now() + delayMs;

        const totalCounts = counters.reduce((sum, row) => sum + row.total, 0);

        function animate(time) {
            const elapsed = Math.max(0, time - start);
            const completedCounts = reduce.matches
                ? totalCounts
                : Math.min(totalCounts, Math.floor(elapsed / msPerCount));

            // 増えた分を上の行から順番に割り当てる
            let remaining = completedCounts;

            for (const { el, total } of counters) {
                const value = Math.min(remaining, total);

                if (value > 0) {
                    el.textContent = "+ " + value;
                } else if (total === 0 && remaining >= 0 && time >= start) {
                    el.textContent = "+ 0";
                } else {
                    el.textContent = "+？";
                }

                remaining -= total;
            }

            if (time < start || completedCounts < totalCounts) {
                countFrame = requestAnimationFrame(animate);
            }
        }

        countFrame = requestAnimationFrame(animate);
    }, {
        threshold: visibleRatio,
    });

    observer.observe(page.querySelector(".press-ledger dl"));
    const facts = JSON.parse(page.dataset.facts);
    const factEl = page.querySelector("[data-fact]");
    const factButton = page.querySelector("[data-fact-next]");
    let currentFact;
    try { currentFact = sessionStorage.getItem("sora-home-fact"); } catch { }

    function showNextFact(animate = false) {
        if (!factEl || facts.length === 0) return;
        const choices = facts.filter(fact => fact !== currentFact);
        currentFact = choices[Math.floor(Math.random() * choices.length)] ?? facts[0];
        factEl.textContent = currentFact;
        try { sessionStorage.setItem("sora-home-fact", currentFact); } catch { }

        if (animate && !reduce.matches) {
            factButton?.querySelector("svg")?.animate(
                [
                    { transform: "rotate(0deg)" },
                    { transform: "rotate(-360deg)" },
                ],
                {
                    duration: 460,
                    easing: "ease-out",
                }
            );
        }
    }

    showNextFact(false);
    factButton?.addEventListener("click", () => showNextFact(true), options);

    const recordWindow = page.querySelector(".press-window");

    recordWindow?.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse") {
            recordWindow.setAttribute("data-pointer-inside", "");
        }
    }, options);

    recordWindow?.addEventListener("pointerleave", (event) => {
        if (event.pointerType === "mouse") {
            recordWindow.removeAttribute("data-pointer-inside");
        }
    }, options);

    const audio = document.querySelector("#site-audio");
    function syncRecords() {
        for (const button of page.querySelectorAll("[data-audio]")) {
            const trackUrl = new URL(button.dataset.audio, location.href).href;
            const isCurrent = Boolean(
                audio && audio.src === trackUrl && !audio.ended
            );
            const playing = isCurrent && !audio.paused;

            button.toggleAttribute("data-current", isCurrent);
            button.setAttribute("aria-pressed", String(Boolean(playing)));
            button.setAttribute("aria-label", button.textContent.trim() + (playing ? "を一時停止" : "を再生"));
        }
    }
    for (const event of ["play", "pause", "ended", "emptied", "error"]) audio?.addEventListener(event, syncRecords, options);
    syncRecords();
    function progress() {
        const distance = document.documentElement.scrollHeight - innerHeight;
        page.style.setProperty("--read", distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0);
    }
    window.addEventListener("scroll", progress, { ...options, passive: true });
    window.addEventListener("resize", progress, options);
    progress();
    disconnect = () => { delete page.dataset.mounted; controller.abort(); observer.disconnect(); cancelAnimationFrame(countFrame); };
}
document.addEventListener("astro:page-load", mount);
document.addEventListener("astro:before-swap", () => disconnect?.());
if (document.readyState !== "loading") mount();
