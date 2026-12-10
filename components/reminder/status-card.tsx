import { CircleAlertIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatDateTime, formatTime, isSameDay } from "@/lib/format";
import type { Plan } from "@/lib/schedule";
import { cn } from "@/lib/utils";

const MAX_SLOTS = 48;

export type Permission = NotificationPermission | "unsupported";

type Props = {
  now: Date;
  plan: Plan;
  permission: Permission;
  duration: number;
  onAllow: () => void;
};

function Headline({
  label,
  value,
  small,
  badge,
}: {
  label: string;
  value: string;
  small?: boolean;
  badge: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p
          className={cn(
            "font-semibold tracking-tight tabular-nums",
            small ? "text-xl" : "text-3xl",
          )}
        >
          {value}
        </p>
      </div>
      {badge}
    </div>
  );
}

export function StatusCard({ now, plan, permission, duration, onAllow }: Props) {
  if (permission === "default") {
    return (
      <Card>
        <CardContent className="flex flex-col gap-3">
          <Headline
            label="시작하려면"
            value="알림을 허용해 주세요"
            small
            badge={<Badge variant="outline">알림 꺼짐</Badge>}
          />
          <p className="text-sm text-muted-foreground">
            브라우저가 권한을 물으면 <b className="text-foreground">허용</b>을 눌러 주세요. 다른
            프로그램을 쓰는 중에도 화면 오른쪽 아래에 알림이 떠요.
          </p>
          <div>
            <Button size="lg" onClick={onAllow}>
              알림 허용하기
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (permission === "denied" || permission === "unsupported") {
    const unsupported = permission === "unsupported";
    return (
      <Card>
        <CardContent className="flex flex-col gap-3">
          <Headline
            label="알림을 보낼 수 없어요"
            value={
              unsupported ? "이 브라우저는 알림을 지원하지 않아요" : "브라우저에서 알림이 차단됐어요"
            }
            small
            badge={<Badge variant="destructive">{unsupported ? "지원 안 함" : "차단됨"}</Badge>}
          />
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertTitle>{unsupported ? "Chrome이나 Edge에서 열어 주세요" : "다시 허용하는 방법"}</AlertTitle>
            <AlertDescription>
              {unsupported
                ? "Windows의 Chrome 또는 Edge에서 이 페이지를 열면 알림을 받을 수 있어요."
                : "주소창 왼쪽의 사이트 정보 아이콘 → 알림 → 허용으로 바꾼 뒤 이 페이지를 새로고침해 주세요."}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  const nextText = isSameDay(plan.next, now) ? formatTime(plan.next) : formatDateTime(plan.next);
  const nextIsToday = isSameDay(plan.next, now);

  let headline: React.ReactNode;
  let note: React.ReactNode = null;
  if (plan.kind === "off") {
    const reason = plan.holidayName ? `공휴일(${plan.holidayName})` : "주말";
    headline = (
      <Headline
        label={`오늘은 ${reason}이라 쉬어요 · 다음 스트레칭`}
        value={formatDateTime(plan.next)}
        small
        badge={<Badge variant="secondary">쉬는 날</Badge>}
      />
    );
  } else if (plan.kind === "ended") {
    headline = (
      <Headline
        label="오늘 알림이 끝났어요 · 다음 스트레칭"
        value={formatDateTime(plan.next)}
        small
        badge={<Badge variant="secondary">업무 시간 끝</Badge>}
      />
    );
  } else if (plan.kind === "resting") {
    const skipped = plan.skipped.map(formatTime).join(", ");
    headline = (
      <Headline
        label="1시간 쉬는 중 · 다음 스트레칭"
        value={nextText}
        small={!nextIsToday}
        badge={<Badge variant="secondary">쉬는 중</Badge>}
      />
    );
    note = (
      <p className="text-sm text-muted-foreground">
        {`${formatTime(plan.skipFrom!)} 알림을 눌러 닫았어요. ${
          skipped ? `${skipped} 알림은 건너뛰고 ` : ""
        }${nextText}부터 다시 알려 드려요.`}
      </p>
    );
  } else {
    headline = (
      <Headline
        label="다음 스트레칭"
        value={nextText}
        badge={
          <Badge>
            <span className="size-1.5 rounded-full bg-current" aria-hidden />
            알림 켜짐
          </Badge>
        }
      />
    );
  }

  // 개발용 짧은 간격에서는 알림 시각이 수백 개라, 지난 시각을 접고 앞으로 올 시각만 일부 보여 준다.
  const upcomingSlots = plan.slots.filter((s) => s.state !== "past");
  const shownSlots = plan.slots.length > MAX_SLOTS ? upcomingSlots.slice(0, MAX_SLOTS) : plan.slots;
  const showSlots = plan.kind === "running" || plan.kind === "resting";
  return (
    <Card>
      <CardContent className="flex flex-col gap-3">
        {headline}
        {note}
        {showSlots && (
          <>
            <Separator />
            <p className="text-sm text-muted-foreground">오늘 남은 알림 {plan.remaining}번</p>
            <ul aria-label="오늘 알림 시각" className="flex flex-wrap gap-1.5">
              {shownSlots.map(({ time, state }) => (
                <li
                  key={time.getTime()}
                  data-state={state}
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs tabular-nums",
                    state === "upcoming" && "bg-secondary text-secondary-foreground",
                    state === "next" && "bg-primary text-primary-foreground",
                    state === "past" && "px-1 text-muted-foreground line-through",
                    state === "skip" && "border border-dashed text-muted-foreground",
                  )}
                >
                  {formatTime(time)}
                </li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground">
              {`이 탭을 열어 둔 동안 알림이 떠요. 알림은 ${duration}초 뒤 저절로 사라지고, 알림을 누르면 바로 닫히고 1시간 동안 쉬어요.`}
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
