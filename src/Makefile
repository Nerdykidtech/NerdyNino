# NerdyNino installer ELF build (run from autoloader-1440/ inside the SDK image).
ifdef PS5_PAYLOAD_SDK
    include $(PS5_PAYLOAD_SDK)/toolchain/prospero.mk
else
    $(error PS5_PAYLOAD_SDK is undefined)
endif

INSTALLER_COMMON := installer/common
include $(INSTALLER_COMMON)/common.mk

SDK := /opt/ps5-payload-sdk
CC := $(SDK)/bin/prospero-clang
STRIP := $(SDK)/bin/prospero-strip
TARGET := $(SDK)/target

CFLAGS := -Os -g -Wall -ffunction-sections -fdata-sections \
          -Iinstaller/include -I$(INSTALLER_COMMON) -I$(TARGET)/include
LDFLAGS := -Wl,--gc-sections
LIBS := $(TARGET)/lib/libmicrohttpd.a -L$(TARGET)/lib -lpthread \
        -lSceNetCtl -lSceUserService -lSceSystemService -lSceAppInstUtil

SRCS := installer/src/main.c installer/src/http_server.c installer/src/payload_store.c \
        $(INSTALLER_COMMON_SRCS) installer/include/file_registry.c
DEPS := $(wildcard installer/include/*.h) $(INSTALLER_COMMON_HEADERS) \
        installer/assets/icon0.png installer/assets/param.json installer/assets/pldmgr_v0.6.6.elf

ELF := build/nerdynino-installer.elf

all: $(ELF)

$(ELF): $(SRCS) $(DEPS)
	@mkdir -p build
	$(CC) $(CFLAGS) $(LDFLAGS) -o $@ $(SRCS) $(LIBS)
	$(STRIP) $@
	@ls -l $@

clean:
	rm -f $(ELF)

.PHONY: all clean
