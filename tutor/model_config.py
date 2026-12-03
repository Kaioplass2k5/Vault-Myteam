from pathlib import Path

MODEL_NAME = "Qwen_Qwen3-4B-Instruct-2507-Q4_K_M.gguf"
MODEL_PATH = Path(__file__).resolve().parent / "models" / MODEL_NAME
MODEL_URL = ("https://huggingface.co/bartowski/Qwen_Qwen3-4B-Instruct-2507-GGUF/resolve/"
             "ae44f08e1392f39c0e474af10c3ff8355c8b6688/" + MODEL_NAME)
MODEL_SHA256 = "2fde00ce69dd4899c70d020845e2638353015bba0fdf161b3eb965f2bca4464e"
