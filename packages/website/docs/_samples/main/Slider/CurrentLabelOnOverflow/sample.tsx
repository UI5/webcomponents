import createReactComponent from "@ui5/webcomponents-base/dist/createReactComponent.js";
import SliderClass from "@ui5/webcomponents/dist/Slider.js";

const Slider = createReactComponent(SliderClass);

const tickmarks = [
  { value: 0, label: "Not Started" },
  { value: 20, label: "Initial Draft" },
  { value: 40, label: "In Development" },
  { value: 60, label: "Under Review" },
  { value: 80, label: "Finalizing" },
  { value: 100, label: "Completed" },
];

function App() {
  return (
    <>
      <style>{`
        .overflow-slider {
            width: 100%;
        }
      `}</style>
      <Slider
        className="overflow-slider"
        accessibleName="Project status"
        min={0}
        max={100}
        value={40}
        showTooltip={true}
        showCurrentLabelOnOverflow={true}
        tickmarks={tickmarks}
      />
    </>
  );
}

export default App;
