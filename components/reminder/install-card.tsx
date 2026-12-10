"use client";

import { InfoIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useInstallPrompt } from "@/hooks/use-install-prompt";

export function InstallCard() {
  const { installed, canInstall, install } = useInstallPrompt();

  return (
    <Card>
      <CardHeader>
        <CardTitle>앱으로 설치</CardTitle>
        <CardDescription>
          앱으로 설치하면 브라우저 탭과 따로 창이 열려서 실수로 닫을 일이 줄어요. 설치한 뒤에는
          Windows에 로그인할 때 자동으로 시작하게 할 수 있어요.
        </CardDescription>
        {installed && (
          <div className="col-start-2 row-span-2 row-start-1 self-start justify-self-end">
            <Badge variant="secondary">설치됨</Badge>
          </div>
        )}
      </CardHeader>
      {(installed || canInstall) && (
        <CardContent className="flex flex-col gap-3">
          {!installed && (
            <div>
              <Button variant="outline" onClick={install}>
                앱으로 설치하기
              </Button>
            </div>
          )}
          {installed && (
            <Alert>
              <InfoIcon />
              <AlertTitle>로그인할 때 자동으로 시작하기</AlertTitle>
              <AlertDescription>
                Edge는 주소창에 edge://apps, Chrome은 chrome://apps를 입력해 이 앱의 메뉴를 열고,
                로그인할 때 시작하는 항목을 켜 주세요.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      )}
    </Card>
  );
}
