// The message at the top of a form: read out at once (role="alert"), marked with the high icon.
import Icon from "../../components/ui/Icon";

export default function FormAlert({ message }) {
  if (!message) return null;
  return (
    <p className="auth-page-alert" role="alert">
      <Icon name="high" />
      {message}
    </p>
  );
}
