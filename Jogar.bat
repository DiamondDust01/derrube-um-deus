@echo off
rem Derrote um Deus: abre o jogo neste computador. Deixe esta janela aberta enquanto joga.
rem So le os arquivos desta pasta e so atende este computador (localhost). Nao instala nada.
title Derrote um Deus (deixe aberta enquanto joga)
cd /d "%~dp0"
if not exist index.html (echo. & echo   Extraia o ZIP inteiro antes de abrir. & echo   Voce abriu este arquivo de dentro do ZIP. Feche esta janela, clique no ZIP com o & echo   botao direito, escolha Extrair Tudo e abra o Jogar.bat da pasta que aparecer. & echo. & pause & exit /b 1)
if "%DUD_PORTA%"=="" set DUD_PORTA=5317
echo.
echo   Derrote um Deus
echo   O jogo abre no navegador. Deixe esta janela aberta; feche quando terminar.
echo.
powershell -NoProfile -Command "$u='http://localhost:'+$env:DUD_PORTA+'/'; $r=(Get-Location).Path; $l=New-Object Net.HttpListener; $l.Prefixes.Add($u); try{$l.Start()}catch{foreach($a in 'publico/index.html','index.html'){try{$q=Invoke-WebRequest ($u+$a) -UseBasicParsing -TimeoutSec 4; if($q.StatusCode -eq 200){Start-Process ($u+$a); exit}}catch{}}; Write-Host 'A porta ja esta em uso por outro programa.'; Read-Host 'Enter para sair'; exit 1}; if(!$env:DUD_CALADO){Start-Process $u}; $t=@{'.html'='text/html; charset=utf-8';'.png'='image/png';'.json'='application/json';'.md'='text/plain; charset=utf-8'}; while($l.IsListening){$c=$l.GetContext(); try{$n=[IO.Path]::GetFileName($c.Request.Url.LocalPath); if(!$n){$n='index.html'}; $p=Join-Path $r $n; if($n -eq 'casa.json'){$i=@([Net.Dns]::GetHostAddresses([Net.Dns]::GetHostName()) | Where-Object {$_.AddressFamily -eq 'InterNetwork'} | ForEach-Object {[string][char]34+$_.IPAddressToString+[string][char]34}); $b=[Text.Encoding]::UTF8.GetBytes('['+($i -join ',')+']'); $c.Response.ContentType='application/json'; $c.Response.Headers.Add('Cache-Control','no-store'); $c.Response.ContentLength64=$b.Length; $c.Response.OutputStream.Write($b,0,$b.Length)}elseif(Test-Path -LiteralPath $p -PathType Leaf){$b=[IO.File]::ReadAllBytes($p); $e=[IO.Path]::GetExtension($p); $c.Response.ContentType=$(if($t[$e]){$t[$e]}else{'application/octet-stream'}); $c.Response.Headers.Add('Cache-Control','no-cache'); $c.Response.ContentLength64=$b.Length; if($c.Request.HttpMethod -ne 'HEAD'){$c.Response.OutputStream.Write($b,0,$b.Length)}}else{$c.Response.StatusCode=404}}catch{}; try{$c.Response.Close()}catch{}}"
