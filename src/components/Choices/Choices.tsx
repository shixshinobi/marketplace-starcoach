import { Icon, type IconName } from "@/components/Icon/Icon";
import styles from "./Choices.module.css";

type ChoicesProps<Id extends string> = {
  options: readonly { id: Id; label: string; icon?: IconName }[];
  /** What was chosen before. */
  chosen?: Id;
  onChoose: (id: Id) => void;
};

/** One answer out of a few. A tap is enough; no other button is needed. */
export function Choices<Id extends string>({ options, chosen, onChoose }: ChoicesProps<Id>) {
  return (
    <div className={styles.choices}>
      {options.map(({ id, label, icon }) => (
        <button
          key={id}
          type="button"
          className={styles.choice}
          aria-pressed={id === chosen}
          // The second tap of a double one would answer the next question, whose choices stand in the same place.
          onClick={(event) => event.detail < 2 && onChoose(id)}
        >
          {icon && <Icon name={icon} />}
          {label}
        </button>
      ))}
    </div>
  );
}
