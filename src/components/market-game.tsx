"use client";

import Image from "next/image";
import { useEffect, useRef, type FormEvent } from "react";
import { marketCoins, marketQuestion, marketRoundLength, moneyLabel, paymentTotal, type MarketCoin, type MarketPayment } from "@/games/market";
import { ArcadeFeedback, ArcadeResults, useArcadeFeedback, type GameFeedback } from "./arcade-feedback";
import { useRoundGame, type SaveTask } from "./use-game-session";

function CoinFace({ coin }: { coin: MarketCoin }) {
  return <span className="market-coin-face" aria-hidden="true">
    <Image src={`/market/coins/${coin}.webp`} width={100} height={100} alt="" unoptimized draggable={false} />
    <span>{coin >= 100 ? `${coin / 100} €` : `${coin} е.ц.`}</span>
  </span>;
}

type MarketDraft = { payment: MarketPayment; feedback: GameFeedback | null };
const emptyTask: MarketDraft = { payment: {}, feedback: null };

function MarketTask({ product, final, next, task: { payment, feedback }, saveTask }: {
  product: ReturnType<typeof marketQuestion>;
  final: boolean;
  next: () => void;
  task: MarketDraft;
  saveTask: SaveTask<MarketDraft>;
}) {
  const report = useArcadeFeedback(feedback, (result) => saveTask({ feedback: result }, result.reaction === "correct"));
  const paid = paymentTotal(payment);
  const correct = feedback?.reaction === "correct";

  function changeCoin(coin: MarketCoin, change: 1 | -1) {
    saveTask({ payment: { ...payment, [coin]: Math.max(0, (payment[coin] ?? 0) + change) } });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (correct) next();
    else if (paid === product.price) report(true, `Плати точно ${moneyLabel(paid)}.`);
    else if (paid > 0) report(false, paid < product.price ? "Сумата е по-малка от цената. Добави още монети." : "Сумата е по-голяма от цената. Върни някоя монета.");
  }

  return (
    <form className="arcade-task market-task" onSubmit={submit}>
      <div className="market-product">
        <span className="market-item-art" aria-hidden="true" style={{ backgroundPosition: `${(product.tile % 3) * 50}% ${Math.floor(product.tile / 3) * 50}%` }} />
        <div><h3>{product.name}</h3><p>Цена <strong>{moneyLabel(product.price)}</strong></p></div>
      </div>
      <fieldset className="market-wallet" disabled={correct}>
        <legend>Избери монети</legend>
        <div>
          {marketCoins.map((coin) => (
            <button type="button" className="market-coin" key={coin} aria-label={`Добави ${moneyLabel(coin)}`} onClick={() => changeCoin(coin, 1)}>
              <CoinFace coin={coin} />
            </button>
          ))}
        </div>
      </fieldset>
      <div className="market-payment">
        <div className="market-total">
          <output aria-live="polite">Общо <strong>{moneyLabel(paid)}</strong></output>
          <button type="button" className="button secondary" disabled={!paid || correct} onClick={() => saveTask({ payment: {} })}>Върни всички</button>
        </div>
        {paid > 0 && <ul aria-label="Избрани монети">
          {marketCoins.filter((coin) => payment[coin]).map((coin) => (
            <li key={coin}>
              <button type="button" className="market-return" disabled={correct} aria-label={`Върни една монета от ${moneyLabel(coin)}`} onClick={() => changeCoin(coin, -1)}>
                <CoinFace coin={coin} /><strong>× {payment[coin]}</strong><span aria-hidden="true">−</span>
              </button>
            </li>
          ))}
        </ul>}
      </div>
      <div className="practice-footer">
        <div className="actions"><button type="submit" className="button game-primary practice-submit" disabled={paid === 0}>
          <span aria-hidden={correct || undefined}>Плати</span>
          <span aria-hidden={!correct}>{final ? "Виж резултата" : "Следваща покупка"}</span>
        </button></div>
        <ArcadeFeedback feedback={feedback} />
      </div>
    </form>
  );
}

export function MarketGame() {
  const { round, index, task, saveTask, next, replay } = useRoundGame("market", emptyTask);
  const heading = useRef<HTMLHeadingElement>(null);
  const complete = index === marketRoundLength;

  useEffect(() => {
    if (index > 0 || round > 0) heading.current?.focus();
  }, [index, round]);

  return (
    <section className="game-board" aria-labelledby="market-game-title">
      <header className="arcade-task-header">
        <p>{complete ? `Покупки · ${marketRoundLength}/${marketRoundLength}` : `Покупка ${index + 1} от ${marketRoundLength}`}</p>
        <h2 id="market-game-title" tabIndex={-1} ref={heading}>{complete ? "Плати точно за всичко!" : "Събери точната сума"}</h2>
      </header>
      {complete ? <ArcadeResults replay={replay} />
        : <MarketTask key={`${round}-${index}`} product={marketQuestion(round, index)} final={index + 1 === marketRoundLength} next={next} task={task} saveTask={saveTask} />}
    </section>
  );
}
