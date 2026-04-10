SHELL:=/bin/bash
.EXPORT_ALL_VARIABLES:


ifeq ($(CI),true)
o:=.ops
include $o/Makefile
endif
