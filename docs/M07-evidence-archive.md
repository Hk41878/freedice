# M07 raw evidence archive

The 23 raw research files listed with individual SHA-256 hashes in `docs/M07-evidence-archive-manifest.json` remain in the working directory but are excluded from the Git checkpoint. Reports, compact statistical summaries, evidence manifests, reproducibility scripts and tests remain in Git. Routine `npm run verify` does not read these archived files; the extended research scripts named in the reports require restoration.

Archive: `/Users/honey/Desktop/apps/freedice/M07-evidence-archive/M07-raw-evidence.tar.gz` (83,122,885 bytes). SHA-256: `19317cb708056f1ce54af29d3536cfab1a115ce331c3e57acf2ed7ef446cae08`. The archive is outside Git and is not a public distribution artifact. Back it up separately before clearing local storage or moving machines. Originals were not deleted.

Restore from the project root after obtaining the archive and manifest:

```sh
shasum -a 256 /Users/honey/Desktop/apps/freedice/M07-evidence-archive/M07-raw-evidence.tar.gz
tar -tzf /Users/honey/Desktop/apps/freedice/M07-evidence-archive/M07-raw-evidence.tar.gz
tar -xzf /Users/honey/Desktop/apps/freedice/M07-evidence-archive/M07-raw-evidence.tar.gz -C /Users/honey/Desktop/apps/freedice/freedice
```

Compare the first command with the SHA-256 above. The manifest contains each restored path, byte count and SHA-256 for independent file verification. Archive creation verified all 23 extracted members byte-for-byte by SHA-256 against their original files. Do not run the extraction over changed local evidence without first preserving it.
