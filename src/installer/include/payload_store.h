#pragma once

/* Writes the embedded Payload Manager ELF to /data/nerdynino/ so the
 * cached autoloader page can ask elfldr (127.0.0.1:9021) to execute it from
 * the console's own disk after a reboot. Returns 0 on success. */
int installer_stage_payloads(void);
