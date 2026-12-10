# Design

화면 작업은 여기서 시작합니다. 모든 규칙은 `docs/decisions/`의 결정 계약이 가지고, 이 파일은 값을 담고 각 요소를 담당하는 계약을 가리키기만 합니다.

## Values

Source: `app/globals.css`. 이 파일이 바뀌면 이 절을 함께 고칩니다.

| Token | Light | Dark |
| --- | --- | --- |
| `--background` | `oklch(1 0 0)` | `oklch(0.145 0 0)` |
| `--foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` |
| `--card` | `oklch(1 0 0)` | `oklch(0.205 0 0)` |
| `--primary` | `oklch(0.205 0 0)` | `oklch(0.922 0 0)` |
| `--primary-foreground` | `oklch(0.985 0 0)` | `oklch(0.205 0 0)` |
| `--secondary` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` |
| `--muted` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` |
| `--muted-foreground` | `oklch(0.556 0 0)` | `oklch(0.708 0 0)` |
| `--accent` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` |
| `--destructive` | `oklch(0.577 0.245 27.325)` | `oklch(0.704 0.191 22.216)` |
| `--border` | `oklch(0.922 0 0)` | `oklch(1 0 0 / 10%)` |
| `--input` | `oklch(0.922 0 0)` | `oklch(1 0 0 / 15%)` |
| `--ring` | `oklch(0.708 0 0)` | `oklch(0.556 0 0)` |

Text roles: 본문과 제목 모두 `--font-sans`(Inter), 코드는 `--font-mono`(Geist Mono).
Radius and spacing: `--radius` `0.625rem`, 파생 값은 `--radius-sm`–`--radius-4xl`. spacing은 Tailwind 기본 scale.

## Components

Source: `components/ui/`. 이 디렉터리가 바뀌면 이 절을 함께 고칩니다.

- `Alert`
- `Badge`
- `Button`
- `Card`
- `Field`
- `Label`
- `NativeSelect`
- `Separator`

## Rejected patterns

- 공식 shadcn component가 있는 일반 UI(Button, Card, Dialog 등)를 직접 markup으로 다시 만들기 → [ui-composition](docs/decisions/ui-composition.md)
- 화면마다 semantic token 대신 임의 색상 쓰기 → [ui-composition](docs/decisions/ui-composition.md)
- 고정 좌표와 임의 pixel 값으로 레이아웃 잡기 → [ui-composition](docs/decisions/ui-composition.md)
- 스트레칭 알림을 페이지 안 팝업이나 Picture-in-Picture 창으로 띄우기 → [reminder-delivery](docs/decisions/reminder-delivery.md)

## Map

- 일반 control, form field, card, overlay → [ui-composition](docs/decisions/ui-composition.md)
- 색상·상태 표현(semantic token) → [ui-composition](docs/decisions/ui-composition.md)
- 페이지 shell, content width, section 간격 → [ui-composition](docs/decisions/ui-composition.md)
- loading, empty, error, disabled 상태 → [ui-composition](docs/decisions/ui-composition.md)
- 스트레칭 알림 표면(OS 알림) → [reminder-delivery](docs/decisions/reminder-delivery.md)
- 스트레칭 알림의 위치와 크기 → [reminder-delivery](docs/decisions/reminder-delivery.md)
