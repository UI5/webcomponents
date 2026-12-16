import "@ui5/webcomponents/dist/RangeSlider.js";

document.querySelector(".overflow-slider").tickmarks = [
    { value: 0, label: "Not Started" },
    { value: 20, label: "Initial Draft" },
    { value: 40, label: "In Development" },
    { value: 60, label: "Under Review" },
    { value: 80, label: "Finalizing" },
    { value: 100, label: "Completed" }
];
