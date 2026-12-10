import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { DEFAULT_SETTINGS, DURATION_OPTIONS, type Settings } from "@/lib/settings";

type Props = { settings: Settings; onChange: (next: Settings) => void };

export function DurationCard({ settings, onChange }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>알림 표시 시간</CardTitle>
        <CardDescription>
          알림이 화면에 떠 있다가 저절로 사라지기까지의 시간이에요. 동작도 이 시간 동안 유지해요.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field className="sm:max-w-[calc(50%-0.375rem)]">
            <FieldLabel htmlFor="duration">표시 시간</FieldLabel>
            <NativeSelect
              id="duration"
              className="w-full"
              value={settings.duration}
              onChange={(e) => onChange({ ...settings, duration: Number(e.target.value) })}
            >
              {DURATION_OPTIONS.map((sec) => (
                <NativeSelectOption key={sec} value={sec}>
                  {sec === DEFAULT_SETTINGS.duration ? `${sec}초 (기본)` : `${sec}초`}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <FieldDescription>바꾸면 다음 알림부터 적용돼요.</FieldDescription>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
