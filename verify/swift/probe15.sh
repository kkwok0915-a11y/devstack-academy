#!/bin/bash
cd "$(dirname "$0")" || exit
sw_vers; swift --version 2>&1 | head -1; swift probe.swift 2>&1 | cut -c1-260 | head -12
exit 0
