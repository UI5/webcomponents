import createReactComponent from "@ui5/webcomponents-base/dist/createReactComponent.js";
import RangeSliderClass from "@ui5/webcomponents/dist/RangeSlider.js";

const RangeSlider = createReactComponent(RangeSliderClass);

function App() {
  return (
    <RangeSlider
      accessibleName="Volume"
      min={0}
      max={100}
      step={10}
      startValue={20}
      endValue={60}
      showTickmarks={true}
      showOnlyCurrentValueLabel={true}
    />
  );
}

export default App;
