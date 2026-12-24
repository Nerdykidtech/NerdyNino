/* Stages the bundled Payload Manager ELF on the console's internal /data
 * volume. The AppCache-cached autoloader page later asks the freshly started
 * elfldr to run it with:
 *     GET http://127.0.0.1:9021/data/nerdynino/pldmgr_v0.6.6.elf?pipe=0
 * which elfldr turns into a local file: URI read (the same local-file
 * mechanism Dump Forge uses for its launch-on-open self copy). That keeps the
 * post-reboot flow completely independent of a PC / DNS server. */

#include <errno.h>
#include <stdio.h>
#include <string.h>
#include <sys/stat.h>
#include <unistd.h>

#include "aldr.h"
#include "payload_store.h"
#include "installer_support.h"

#define ALDR_PAYLOAD_DIR "/data/nerdynino"
#define ALDR_PAYLOAD_PATH "/data/nerdynino/pldmgr_v0.6.6.elf"
#define ALDR_STAMP_PATH "/data/nerdynino/installed.txt"

/* The Payload Manager v0.6.6 ELF is embedded at link time. */
__asm__(
    ".section .rodata\n"
    ".global aldr_pldmgr_blob\n"
    ".global aldr_pldmgr_blob_end\n"
    ".align 16\n"
    "aldr_pldmgr_blob:\n"
    ".incbin \"installer/assets/pldmgr_v0.6.6.elf\"\n"
    "aldr_pldmgr_blob_end:\n"
    ".previous\n");
extern const unsigned char aldr_pldmgr_blob[];
extern const unsigned char aldr_pldmgr_blob_end[];

static int mkdir_p(const char *path, mode_t mode) {
    char tmp[256];
    snprintf(tmp, sizeof(tmp), "%s", path);
    size_t len = strlen(tmp);
    if (len == 0) return 0;
    if (tmp[len - 1] == '/') tmp[len - 1] = '\0';
    for (char *p = tmp + 1; *p; p++) {
        if (*p == '/') {
            *p = '\0';
            if (mkdir(tmp, mode) != 0 && errno != EEXIST) return -1;
            *p = '/';
        }
    }
    if (mkdir(tmp, mode) != 0 && errno != EEXIST) return -1;
    return 0;
}

int installer_stage_payloads(void) {
    const unsigned char *blob = aldr_pldmgr_blob;
    size_t size = (size_t)(aldr_pldmgr_blob_end - aldr_pldmgr_blob);

    if (size < 0x1000 || blob[0] != 0x7f || blob[1] != 'E' || blob[2] != 'L' || blob[3] != 'F') {
        installer_log("[ALDR] Embedded Payload Manager blob is not an ELF (size=%u)\n", (unsigned)size);
        return -2;
    }

    if (mkdir_p(ALDR_PAYLOAD_DIR, 0755) != 0) {
        installer_log("[ALDR] Cannot create %s (errno=%d)\n", ALDR_PAYLOAD_DIR, errno);
        return -1;
    }

    FILE *f = fopen(ALDR_PAYLOAD_PATH, "wb");
    if (!f) {
        installer_log("[ALDR] Cannot open %s for writing (errno=%d)\n", ALDR_PAYLOAD_PATH, errno);
        return -1;
    }
    size_t written = fwrite(blob, 1, size, f);
    int flush_err = fflush(f);
    int sync_err = fsync(fileno(f));
    int close_err = fclose(f);
    if (written != size || flush_err != 0 || close_err != 0) {
        installer_log("[ALDR] Failed to write %s (wrote %u/%u, errno=%d)\n",
                      ALDR_PAYLOAD_PATH, (unsigned)written, (unsigned)size, errno);
        return -1;
    }
    (void)sync_err;

    installer_log("[ALDR] Payload Manager staged at %s (%u bytes)\n",
                  ALDR_PAYLOAD_PATH, (unsigned)size);

    /* Small human-readable stamp (also lets the build/test harness confirm the
     * stage without executing the payload). */
    char stamp[512];
    int n = snprintf(stamp, sizeof(stamp),
                     "NerdyNino payload staging\n"
                     "installer: v%s (built %s)\n"
                     "payload: %s (%u bytes)\n"
                     "optional: /data/nerdynino/hydraps5.elf or /data/hydraps5/hydraps5.elf\n",
                     ALDR_FULL_VERSION, ALDR_BUILD_TIME, ALDR_PAYLOAD_PATH, (unsigned)size);
    FILE *mf = fopen(ALDR_STAMP_PATH, "w");
    if (mf) {
        if (n > 0) fwrite(stamp, 1, (size_t)n, mf);
        fclose(mf);
    } else {
        installer_log("[ALDR] (could not write %s, errno=%d)\n", ALDR_STAMP_PATH, errno);
    }

    installer_notify("NerdyNino: Payload Manager staged");
    return 0;
}
