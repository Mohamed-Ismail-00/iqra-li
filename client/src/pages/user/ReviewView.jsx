// P6-09: one review request: its status, a link to the paper, and the chat with the reviewer.
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import { useRealtime } from "../../context/RealtimeContext";
import { getReview } from "../../api/reviews";
import useFetch from "../../hooks/useFetch";
import Skeleton from "../../components/ui/Skeleton";
import ErrorState from "../../components/ui/ErrorState";
import Icon from "../../components/ui/Icon";
import ReviewChat from "../../components/review/ReviewChat";
import "./DocumentView.css";

export default function ReviewView() {
  const { t } = useSettings();
  const { id } = useParams();
  const { status, data, error, retry } = useFetch(() => getReview(id), [id]);
  const { userChannel } = useRealtime();

  // Claiming and finishing send the owner a notification that links here: read the request again.
  useEffect(() => {
    if (!userChannel) return;
    const onNotification = (event) => {
      if (event.data.link === `/reviews/${id}`) retry();
    };
    userChannel.subscribe("notification:new", onNotification);
    return () => userChannel.unsubscribe("notification:new", onNotification);
  }, [userChannel, id, retry]);

  let content;
  if (status === "loading" && !data) content = <Skeleton rows={3} label={t("app.loading")} />;
  else if (status === "error") content = <ErrorState code={error} onRetry={retry} />;
  else {
    content = (
      <>
        <p>
          {t("review.statusLabel")} <strong>{t(`review.status_${data.status}`)}</strong>
          {data.reviewer && ` · ${t("review.reviewer", { name: data.reviewer.name })}`}
        </p>
        <p>
          <Link to={`/documents/${data.document}`}>{t("review.openPaper")}</Link>
        </p>
        <ReviewChat request={data} />
      </>
    );
  }

  return (
    <section className="page">
      <Link className="document-view-back" to="/reviews">
        <Icon name="previous" size={18} />
        {t("review.listTitle")}
      </Link>
      <h1 dir="auto">{data ? data.documentTitle : t("review.title")}</h1>
      {content}
    </section>
  );
}
