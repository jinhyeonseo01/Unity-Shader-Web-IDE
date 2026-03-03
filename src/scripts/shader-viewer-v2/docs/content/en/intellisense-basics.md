# How IntelliSense Works

## Architecture

```text
Monaco(Main)
  -> Worker RPC
  -> Language Service
     - ShaderLab Router
     - HLSL Parser/Semantic
```

## Main Features

- Completion
- Hover / Signature Help
- Definition / References
- Diagnostics (edit mode)

## Note

While project symbols are still loading in background, some cross-file results can be limited.
