import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { formatInterval } from "@/lib/format";
import { DEFAULT_SETTINGS, INTERVAL_OPTIONS, type Settings } from "@/lib/settings";

type Props = { settings: Settings; onChange: (next: Settings) => void };

export function IntervalCard({ settings, onChange }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>알림 간격</CardTitle>
        <CardDescription>
          업무 시작 시각부터 이 간격으로 알려 드려요. 점심시간에도 알려 드려요.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field className="sm:max-w-[calc(50%-0.375rem)]">
            <FieldLabel htmlFor="interval">알림 간격</FieldLabel>
            <NativeSelect
              id="interval"
              className="w-full"
              value={settings.interval}
              onChange={(e) => onChange({ ...settings, interval: Number(e.target.value) })}
            >
              {INTERVAL_OPTIONS.map((min) => (
                <NativeSelectOption key={min} value={min}>
                  {min === DEFAULT_SETTINGS.interval
                    ? `${formatInterval(min)} (기본)`
                    : formatInterval(min)}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <FieldDescription>바꾸면 바로 적용돼요.</FieldDescription>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
