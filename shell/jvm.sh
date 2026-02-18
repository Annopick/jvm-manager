#!/usr/bin/env bash
# jvm-manager shell 集成
# 使用方式: eval "$(jvm init)"

__JVM_CLI="__JVM_CLI__"

jvm() {
  case "$1" in
    use)
      command node "$__JVM_CLI" "$@"
      local rc=$?
      if [ $rc -ne 0 ]; then
        return $rc
      fi

      local env_flag="--global"
      local arg
      for arg in "$@"; do
        if [ "$arg" = "--project" ]; then
          env_flag="--project"
          break
        fi
      done

      eval "$(command node "$__JVM_CLI" env "$env_flag" 2>/dev/null)"
      ;;
    env)
      eval "$(command node "$__JVM_CLI" "$@")"
      ;;
    *)
      command node "$__JVM_CLI" "$@"
      ;;
  esac
}

if [ -L "${HOME}/.local/share/jvm-manager/current" ]; then
  eval "$(command node "$__JVM_CLI" env --global 2>/dev/null)"
fi
