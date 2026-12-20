import createReactComponent from "@ui5/webcomponents-base/dist/createReactComponent.js";
import RangeSliderClass from "@ui5/webcomponents/dist/RangeSlider.js";

const RangeSlider = createReactComponent(RangeSliderClass);

function App() {
  return (
    <>
      <style>{`
        .responsive-slider {
            width: 100%;
        }
      `}</style>
      <RangeSlider
        className="responsive-slider"
        accessibleName="Volume"
        min={0}
        max={100}
        step={10}
        startValue={20}
        endValue={60}
        showTickmarks={true}
        labelInterval={1}
        showCurrentLabelOnOverflow={true}
      />
    </>
  );
}

export default App;
