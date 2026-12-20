import createReactComponent from "@ui5/webcomponents-base/dist/createReactComponent.js";
import RangeSliderClass from "@ui5/webcomponents/dist/RangeSlider.js";

const RangeSlider = createReactComponent(RangeSliderClass);

function App() {
  return (
    <>
      <style>{`
        .labeled-slider::part(tickmark-label) {
            display: none;
        }
        .labeled-slider::part(current-tickmark-label) {
            display: block;
        }
      `}</style>
      <RangeSlider
        className="labeled-slider"
        accessibleName="Volume"
        min={0}
        max={100}
        step={10}
        startValue={20}
        endValue={60}
        showTickmarks={true}
        labelInterval={1}
      />
    </>
  );
}

export default App;
