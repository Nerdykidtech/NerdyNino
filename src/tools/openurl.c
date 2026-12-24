/* Dev/test helper: open the PS5 system browser at a URL (default: the NerdyNino
 * tile's deeplink). It is NOT installed; it was used to exercise the cached
 * page while the installer server was down, exactly as the tile would.
 *
 * Build (inside the SDK image, same target as the installer):
 *   /opt/ps5-payload-sdk/bin/prospero-clang -O2 -Wall -o openurl.elf openurl.c \
 *       -lSceSystemService -lSceUserService
 * Send it to the running elfldr on 9021 as a raw ELF over TCP, or host it and
 * use ?uri=. Pass another URL as argv[1] if elfldr gives you args.
 */
#include <stdio.h>

extern int sceSystemServiceLaunchWebBrowser(const char *uri);
extern int sceUserServiceInitialize(void *);

int main(int argc, char **argv) {
  int uprio = 256;
  sceUserServiceInitialize(&uprio);
  const char *url = argc > 1 ? argv[1] : "http://127.0.0.1:18181/app/index.html";
  int r = sceSystemServiceLaunchWebBrowser(url);
  printf("openurl: %s -> 0x%x\n", url, (unsigned)r);
  fflush(stdout);
  return 0;
}
