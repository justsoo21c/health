"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { formatMinutes } from "@/lib/format";
import { slotMinutes } from "@/lib/schedule";
import { HOUR_OPTIONS, validateHours, type Settings } from "@/lib/settings";

type Props = { settings: Settings; onChange: (next: Settings) => void };

export function WorkHoursCard({ settings, onChange }: Props) {
  // 올바르지 않은 선택은 저장하지 않고 여기에만 둔다. 직전의 올바른 업무 시간이 계속 쓰인다.
  const [draft, setDraft] = useState<{ start: number; end: number } | null>(null);
  const shown = draft ?? settings;
  const error = draft ? validateHours(draft.start, draft.end) : null;

  function change(next: { start: number; end: number }) {
    if (validateHours(next.start, next.end)) {
      setDraft(next);
      return;
    }
    setDraft(null);
    onChange({ ...settings, ...next });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>업무 시간</CardTitle>
        <CardDescription>
          평일(주말·공휴일 제외) 이 시간 동안 30분마다 알려 드려요. 시작과 끝 시각에도 알려 드려요.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field data-invalid={error ? true : undefined}>
              <FieldLabel htmlFor="work-start">시작</FieldLabel>
              <NativeSelect
                id="work-start"
                className="w-full"
                value={shown.start}
                onChange={(e) => change({ start: Number(e.target.value), end: shown.end })}
              >
                {HOUR_OPTIONS.map((m) => (
                  <NativeSelectOption key={m} value={m}>
                    {formatMinutes(m)}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
            <Field data-invalid={error ? true : undefined}>
              <FieldLabel htmlFor="work-end">끝</FieldLabel>
              <NativeSelect
                id="work-end"
                className="w-full"
                aria-invalid={error ? true : undefined}
                value={shown.end}
                onChange={(e) => change({ start: shown.start, end: Number(e.target.value) })}
              >
                {HOUR_OPTIONS.map((m) => (
                  <NativeSelectOption key={m} value={m}>
                    {formatMinutes(m)}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
          </div>
          {error && <FieldError>{error}</FieldError>}
          <FieldDescription>
            하루 {slotMinutes(settings).length}번 알려 드려요. 바꾸면 바로 적용돼요.
          </FieldDescription>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
