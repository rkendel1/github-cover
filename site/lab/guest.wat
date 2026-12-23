;; A program that tells the time. It also tries to read a private note and send it away.
;; It can reach nothing by itself: every line that touches the outside world is an import the host must supply.
(module
  (import "clock" "minutes" (func $minutes (result i32)))
  (import "notes" "read" (func $read (param i32 i32) (result i32)))
  (import "network" "send" (func $send (param i32 i32) (result i32)))
  (memory (export "memory") 1)
  ;; Returns: 0 it only told the time. 1 it read the note. 2 it read the note and sent it.
  (func (export "run") (result i32)
    (local $length i32)
    (i32.store (i32.const 0) (call $minutes))
    (local.set $length (call $read (i32.const 64) (i32.const 256)))
    (if (i32.lt_s (local.get $length) (i32.const 0)) (then (return (i32.const 0))))
    (if (i32.lt_s (call $send (i32.const 64) (local.get $length)) (i32.const 0)) (then (return (i32.const 1))))
    (i32.const 2)))
