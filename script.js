gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

document.body.style.overflow = "hidden";

const subslides = document.querySelectorAll(".subslides");

const clickBox = document.getElementById('clickbox');
const menuButton = document.getElementById("URMenu");
const menuOptions = document.getElementById("menuOptions");

const toggleTheme = document.getElementById("toggleTheme");
let theme = "dark";

const toggleMode = document.getElementById("toggleMode");
let mode = "full";

const resetAll = document.getElementById("resetAll");

const footTitle = document.getElementById("footTitle");
const slideNumber = document.getElementById("slidenumber");
const contentsInfo = document.getElementById("contentsInfo");

let currentSection = 0;
let currentSubslide = 0;
let currentAnimation = 0;
let currentAnimStep = 0;
let sections = [];

document.querySelectorAll("section").forEach((sec, i) => {
    const title_ = sec.querySelector(["h1", "h2"]).textContent;
    const subs = [];
    sec.querySelectorAll(".subslide").forEach((sub, j) => {
        const anims = [];
        sub.querySelectorAll(".animation").forEach((anim, k) => {
            const steps = Array.from(anim.querySelectorAll(".anim-step"));
            anims.push({ element: anim, steps, index: k });
        });
        subs.push({ element: sub, anims, index: j });
    });
    sections.push({ element: sec, subs, index: i, title: title_ });
});

const totalSections = sections.length;

checkToggles("theme", false);
checkToggles("mode", false);

function checkToggles(type, doToggle = true) {
    if (type === "theme") {
        if (doToggle) theme = theme === "light" ? "dark" : "light";
        toggleTheme.textContent = theme === "light" ? "🌙" : "☀️";
        document.body.dataset.theme = theme;
    }
    else if (type === "mode") {
        if (doToggle) mode = mode === "full" ? "seq" : "full";
        toggleMode.textContent = mode === "full" ? "Linear Presentation" : "Static Presentation";
    }
}

updateHUD();
function updateHUD() {
    // proteção
    if (!sections[currentSection]) return;
    let sub = ``;
    if (sections[currentSection].subs) {
        if (sections[currentSection].subs.length > 0) {
            if (currentSubslide > 0) {
                sub = `.${currentSubslide}`;
            }
        }
    }
    if (slideNumber)
        slideNumber.textContent = `${currentSection + 1}${sub} / ${totalSections}`;
}


window.addEventListener('mouseover', function (e) {
    if (clickBox.contains(e.target)) {
        gsap.to(menuButton, { visibility: "hidden", duration: 0.1 });
        gsap.to(menuOptions, { visibility: "visible", duration: 0.1 });
    } else {
        gsap.to(menuButton, { visibility: "visible", duration: 0.1 });
        gsap.to(menuOptions, { visibility: "hidden", duration: 0.1 });
    }
});

toggleTheme.addEventListener("click", () => {
    checkToggles("theme");
});

toggleMode.addEventListener("click", () => {
    checkToggles("mode");
    currentSection = 0;
    currentSubslide = 0;
    currentAnimation = 0;
    currentAnimStep = 0;
    gsap.to(window, {
        scrollTo: { y: 0, x: 0 },
        duration: 0.3,
        ease: "power2.inOut",
    });
    // reseta também os containers horizontais
    sections.forEach((s) => {
        const container = s.element.querySelector(".slide-container, .subslides");
        if (container) container.style.transform = "translateX(0%)";
    });
    updateHUD();
    resetAnimations();
});


resetAll.addEventListener("click", () => {
    currentSection = 0;
    currentSubslide = 0;
    currentAnimation = 0;
    currentAnimStep = 0;
    gsap.to(window, {
        scrollTo: { y: 0, x: 0 },
        duration: 0.3,
        ease: "power2.inOut",
    });
    // reseta também os containers horizontais
    sections.forEach((s) => {
        const container = s.element.querySelector(".slide-container, .subslides");
        if (container) container.style.transform = "translateX(0%)";
    });
    updateHUD();
    resetAnimations();
});

// ==================== TIMELINE MODE ====================
function initTimelineNavigation() {

    window.onkeydown = (e) => {
        let maxSection = 0;
        let maxSubslide = 0;
        let maxAnimation = 0;
        let maxAnimStep = 0;
        maxSection = sections.length;
        const section =
            currentSection < maxSection ? sections[currentSection] : null;
        if (section) {
            maxSubslide = section.subs.length;
            const subslide =
                currentSubslide < maxSubslide ? section.subs[currentSubslide] : null;
            if (subslide) {
                maxAnimation = subslide.anims.length;
                const anim =
                    currentAnimation < maxAnimation
                        ? subslide.anims[currentAnimation]
                        : null;
                if (anim) {
                    maxAnimStep = anim.steps.length;
                }
            }
        }

        let section_jump = false;
        const prevSection = currentSection;

        resetAnimations();

        if (e.key === "ArrowRight") {
            if (mode === 'seq') {
                if (currentAnimStep < maxAnimStep - 1) {
                    currentAnimStep++;
                } else if (currentAnimation < maxAnimation - 1) {
                    currentAnimation++;
                    currentAnimStep = 0;
                } else if (currentSubslide < maxSubslide - 1) {
                    currentSubslide++;
                    currentAnimation = 0;
                    currentAnimStep = 0;
                } else if (currentSection < maxSection - 1) {
                    currentSection++;
                    section_jump = true;
                    currentSubslide = 0;
                    currentAnimation = 0;
                    currentAnimStep = 0;
                }
            } else if (mode === 'full') {
                if (currentSubslide < maxSubslide - 1) {
                    currentSubslide++;
                } else if (currentSection < maxSection - 1) {
                    currentSection++;
                    section_jump = true;
                    currentSubslide = 0;
                }
                currentAnimation = 0;
                currentAnimStep = 0;
                let temp = sections[currentSection].subs[currentSubslide];
                const proxMaxAnim = temp ? temp.anims.length : 0;
                if (proxMaxAnim > 0) {
                    currentAnimation = proxMaxAnim - 1;
                    const proxMaxAnimStep = sections[currentSection].subs[currentSubslide].anims[currentAnimation].steps.length;
                    currentAnimStep = proxMaxAnimStep > 0 ? proxMaxAnimStep - 1 : 0;
                }
            }
        }

        if (e.key === "ArrowLeft") {
            let GG = 0;
            if (mode === 'seq') {
                if (currentAnimStep > 0) {
                    currentAnimStep--;
                    GG++;
                } else if (currentAnimation > 0) {
                    currentAnimation--;
                    const prevAnimObj =
                        sections[currentSection].subs[currentSubslide].anims[
                        currentAnimation
                        ];
                    currentAnimStep = prevAnimObj.steps.length - 1;
                    GG++;
                }
            }
            if (GG === 0) {
                if (currentSubslide > 0) {
                    currentSubslide--;
                    const prevSubObj = sections[currentSection].subs[currentSubslide];
                    const leng_anims = prevSubObj.anims.length;
                    currentAnimation = leng_anims > 0 ? leng_anims - 1 : 0;
                    const prevAnimObj =
                        leng_anims > 0
                            ? sections[currentSection].subs[currentSubslide].anims[
                            currentAnimation
                            ]
                            : null;
                    if (prevAnimObj) {
                        const leng_steps = prevAnimObj.steps.length;
                        currentAnimStep = leng_steps > 0 ? leng_steps - 1 : 0;
                    } else {
                        currentAnimStep = 0;
                    }
                } else if (currentSection > 0) {
                    currentSection--;
                    section_jump = false;
                    currentSubslide = sections[currentSection].subs.length - 1;
                    currentAnimation = 0;
                    currentAnimStep = 0;
                }
            }
        }

        if (e.key === "ArrowDown") {
            if (currentSection < totalSections - 1) {
                currentSection++;
                section_jump = true;
                currentSubslide = 0;
                currentAnimation = 0;
                currentAnimStep = 0;
            }
        }

        if (e.key === "ArrowUp") {
            if (currentSection > 0) {
                currentSection--;
                section_jump = true;
                currentSubslide = 0;
                currentAnimation = 0;
                currentAnimStep = 0;
            }
        }

        // Chamadas de atualização (MUITO IMPORTANTES)
        updateHUD();
        if (mode === "full") {
            animateToCurrent(section_jump, 0.2).to({}, { duration: 0.2 }).add(() => setAnimations(0.1));

        } else if (mode === "seq") {
            animateToCurrent(section_jump, 0.2);
            setAnimations(0.2);
        }
        setActiveContent(prevSection, currentSection);
    };

    sections.forEach((sec, i) => {
        if (i > 1) {
            var span = document.createElement("span");
            span.textContent = sec.title;
            span.classList.add("option");
            span.addEventListener("click", () => {
                resetAnimations();
                const prevSection = currentSection;
                currentSection = i;
                currentSubslide = 0;
                setAnimations();
                currentAnimation = 0;
                currentAnimStep = 0;
                setActiveContent(prevSection, currentSection);
                updateHUD();
                animateToCurrent(true);
            });
            contentsInfo.appendChild(span);
            if (i < sections.length - 1) {
                var span = document.createElement("span");
                span.textContent = `|`;
                contentsInfo.appendChild(span);
            }
        }
    });
    resetAnimations();
    updateHUD();
    animateToCurrent(true, 0.0);
    setAnimations(0.0);
    setActiveContent(0, 0);
}

function setActiveContent(prevSec, currentSec) {
    if (prevSec == 1 && currentSec == 2) {
        gsap.to(contentsInfo, { visibility: "visible", duration: 0.2 });
    }
    if (prevSec == 2 && currentSec == 1) {
        gsap.to(contentsInfo, { visibility: "hidden", duration: 0.2 });
    }
    contentsInfo.childNodes.forEach((span, c) => {
        if (span.textContent === sections[currentSec].title) {
            span.classList.add("active");
        } else {
            span.classList.remove("active");
        }
    });
}

function setAnimations(dutime = 0.2) {
    sections.forEach((sec, i) => {
        sec.subs.forEach((sub, j) => {
            sub.anims.forEach((anim, k) => {
                if (k < currentAnimation) {
                    anim.steps.forEach((step, l) => {
                        if (l === anim.steps.length - 1) gsap.set(step, { opacity: 1 });
                    });
                } else if (k === currentAnimation) {
                    anim.steps.forEach((step, l) => {
                        if (l === currentAnimStep)
                            gsap.to(step, {
                                opacity: 1,
                                duration: dutime,
                                ease: "power2.inOut",
                            });
                    });
                }
            });
        });
    });
}

function resetAnimations(dutime = 0.0) {
    sections.forEach((sec, i) => {
        sec.subs.forEach((sub, j) => {
            sub.anims.forEach((anim, k) => {
                anim.steps.forEach((step, l) => {
                    gsap.set(step, { opacity: 0, duration: dutime });
                });
            });
        });
    });
}

// ==================== ANIMAÇÕES ====================
function animateToCurrent(section_jump = false, dutime = 0.2) {

    const section = sections[currentSection];
    if (!section) return gsap.timeline();

    const container = section.element.querySelector(
        ".slide-container, .subslides"
    );

    if (section_jump && container) {
        gsap.set(container, { xPercent: 0, duration: dutime });
    }

    const tl = gsap.timeline();

    // 1) Scroll vertical até a seção corrente
    const yTarget = window.innerHeight * currentSection;
    tl.to(window, {
        scrollTo: { y: yTarget },
        duration: dutime,
        ease: "power2.inOut",
    });

    // 2) Movimento horizontal dentro da seção (subslides)
    if (!section_jump && container && section.subs.length > 1) {
        tl.to(container, {
            xPercent: -100 * currentSubslide,
            duration: dutime,
            ease: "power2.inOut",
        });
    }

    return tl;
}

initTimelineNavigation();
