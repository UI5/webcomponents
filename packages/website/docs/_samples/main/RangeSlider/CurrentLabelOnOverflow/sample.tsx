import createReactComponent from "@ui5/webcomponents-base/dist/createReactComponent.js";
import RangeSliderClass from "@ui5/webcomponents/dist/RangeSlider.js";

const RangeSlider = createReactComponent(RangeSliderClass);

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
      <RangeSlider
        className="overflow-slider"
        accessibleName="Project status"
        min={0}
        max={100}
        startValue={20}
        endValue={60}
        showTooltip={true}
        showCurrentLabelOnOverflow={true}
        tickmarks={tickmarks}
      />
    </>
  );
}

export default App;
