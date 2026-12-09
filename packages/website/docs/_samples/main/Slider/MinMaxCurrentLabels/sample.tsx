import createReactComponent from "@ui5/webcomponents-base/dist/createReactComponent.js";
import SliderClass from "@ui5/webcomponents/dist/Slider.js";

const Slider = createReactComponent(SliderClass);

const tickmarks = [
  { value: 0, label: "Jan" },
  { value: 1, label: "Feb" },
  { value: 2, label: "Mar" },
  { value: 3, label: "Apr" },
  { value: 4, label: "May" },
  { value: 5, label: "Jun" },
  { value: 6, label: "Jul" },
  { value: 7, label: "Aug" },
  { value: 8, label: "Sep" },
  { value: 9, label: "Oct" },
  { value: 10, label: "Nov" },
  { value: 11, label: "Dec" },
];

function App() {
  return (
    <>
      <style>{`
        .labeled-slider::part(tickmark-label) {
            display: none;
        }
        .labeled-slider::part(current-tickmark-label),
        .labeled-slider::part(min-max-tickmark-label) {
            display: block;
        }
      `}</style>
      <Slider
        className="labeled-slider"
        accessibleName="Month"
        min={0}
        max={11}
        step={1}
        value={3}
        showTooltip={true}
        tickmarks={tickmarks}
      />
    </>
  );
}

export default App;
