import styles from "./Field.module.css";

/** What is wrong and how to fix it. Its place is always there, so that a message in it is read out at once. */
export function ErrorText({ id, children }: { id?: string; children?: string }) {
  return (
    <div role="alert">
      {children && (
        <p id={id} className={styles.error}>
          {children}
        </p>
      )}
    </div>
  );
}
