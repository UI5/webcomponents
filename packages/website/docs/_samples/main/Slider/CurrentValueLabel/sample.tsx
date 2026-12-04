import createReactComponent from "@ui5/webcomponents-base/dist/createReactComponent.js";
import SliderClass from "@ui5/webcomponents/dist/Slider.js";

const Slider = createReactComponent(SliderClass);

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
      <Slider
        className="labeled-slider"
        accessibleName="Volume"
        min={0}
        max={100}
        step={10}
        value={40}
        showTickmarks={true}
        labelInterval={1}
      />
    </>
  );
}

export default App;
