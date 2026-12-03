type MetricCounterProps = {
  value: number | null;
};

export default function MetricCounter({ value }: MetricCounterProps) {
  return (
    <span aria-live="polite">
      {value === null ? "Not Available" : value}
    </span>
  );
}
