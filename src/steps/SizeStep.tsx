import { useEffect, useState } from "react";

import { Step, StepNav } from "../components/index.ts";
import { POSTCARD_SIZES } from "../constants.ts";
import { useAppDispatch, useAppSelector, useStepNav } from "../hooks.ts";
import { quotePostcard } from "../mailmanapi.ts";
import { setSelectedSize } from "../store/postcard-slice.ts";
import { formatPrice } from "../util.ts";

export default function SizeStep() {
  const dispatch = useAppDispatch();
  const nav = useStepNav();
  const selectedIndex = useAppSelector((state) => state.postcard.size.selectedIndex);
  const payByCard = useAppSelector((state) => state.postcard.payByCard);

  // Asked for each time, so they are the prices the payment page shows. Until
  // they arrive, or when they can't, the sizes stand there without one.
  const [cardPrices, setCardPrices] = useState<number[]>([]);
  useEffect(() => {
    if (!payByCard) return;
    let cancelled = false;
    Promise.all(POSTCARD_SIZES.map(quotePostcard)).then(
      (prices) => !cancelled && setCardPrices(prices),
      () => {},
    );
    return () => {
      cancelled = true;
    };
  }, [payByCard]);

  const label = (index: number) => {
    const size = POSTCARD_SIZES[index]!;
    const price = payByCard ? cardPrices[index] : size.price;
    return price === undefined ? size.display : `${size.display} - ${formatPrice(price)}`;
  };

  return (
    <Step title="postcard size">
      <select
        value={selectedIndex}
        onChange={(event) => dispatch(setSelectedSize(Number(event.target.value)))}
        aria-label="postcard size"
      >
        {POSTCARD_SIZES.map((size, index) => (
          <option key={size.name} value={index}>
            {label(index)}
          </option>
        ))}
      </select>
      <StepNav onBack={nav.back} onNext={nav.next} nextDisabled={!POSTCARD_SIZES[selectedIndex]} />
    </Step>
  );
}
