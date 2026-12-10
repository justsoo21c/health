import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { DEFAULT_DEV_SETTINGS, DEV_STEP_OPTIONS, type DevSettings } from "@/lib/dev-settings";

type Props = { dev: DevSettings; onChange: (next: DevSettings) => void };

/** 개발 환경에서만 보인다. 알림이 제대로 뜨는지 짧은 간격으로 확인할 때 쓴다. */
export function DevCard({ dev, onChange }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>개발용 짧은 간격</CardTitle>
        <CardDescription>
          개발 환경에서만 보이는 설정이에요. 업무 시작 시각부터 이 간격으로 알림을 보내서 실제 알림을 빠르게
          확인할 수 있어요. 켜면 설정한 알림 간격보다 우선해요.
        </CardDescription>
        <div className="col-start-2 row-span-2 row-start-1 self-start justify-self-end">
          <Badge variant="outline">개발 전용</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field className="sm:max-w-[calc(50%-0.375rem)]">
            <FieldLabel htmlFor="dev-step">짧은 간격</FieldLabel>
            <NativeSelect
              id="dev-step"
              className="w-full"
              value={dev.step}
              onChange={(e) => onChange({ ...dev, step: Number(e.target.value) })}
            >
              {DEV_STEP_OPTIONS.map((min) => (
                <NativeSelectOption key={min} value={min}>
                  {min === DEFAULT_DEV_SETTINGS.step ? "사용 안 함" : `${min}분`}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <Field orientation="horizontal">
            <input
              id="dev-ignore-days"
              type="checkbox"
              className="size-4 accent-primary"
              checked={dev.ignoreDays}
              onChange={(e) => onChange({ ...dev, ignoreDays: e.target.checked })}
            />
            <FieldLabel htmlFor="dev-ignore-days">주말과 공휴일에도 알리기</FieldLabel>
          </Field>
          <FieldDescription>
            업무 시간 안에서만 알려요. 바꾸면 다음 알림부터 적용돼요.
          </FieldDescription>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
