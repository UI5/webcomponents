import createReactComponent from "@ui5/webcomponents-base/dist/createReactComponent.js";
import SliderClass from "@ui5/webcomponents/dist/Slider.js";

const Slider = createReactComponent(SliderClass);

function App() {
  return (
    <Slider
      accessibleName="Volume"
      min={0}
      max={100}
      step={10}
      value={40}
      showTickmarks={true}
      showOnlyCurrentValueLabel={true}
    />
  );
}

export default App;
