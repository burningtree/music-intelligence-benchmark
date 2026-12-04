package server

import (
	"os"
	"path/filepath"

	"gopkg.in/yaml.v3"
)

// manifestTakes reads mib's generation manifest for an experiment
// (generation/<experiment>/manifest.yaml, local and gitignored) and returns the
// brief's takes that were made: done or generated as "generated", failed as
// "failed". Takes still to do are left out. No manifest means no takes.
func (s *Server) manifestTakes(experiment, brief string) []take {
	if s.cfg.GenerationDir == "" {
		return nil
	}
	raw, err := os.ReadFile(filepath.Join(s.cfg.GenerationDir, experiment, "manifest.yaml"))
	if err != nil {
		return nil
	}
	var m struct {
		Outputs []struct {
			System       string `yaml:"system"`
			Brief        string `yaml:"brief"`
			Take         int    `yaml:"take"`
			Status       string `yaml:"status"`
			ModelVersion string `yaml:"model_version"`
			Notes        string `yaml:"notes"`
		} `yaml:"outputs"`
	}
	if err := yaml.Unmarshal(raw, &m); err != nil {
		s.log.Warn("unreadable generation manifest", "experiment", experiment, "err", err)
		return nil
	}
	out := []take{}
	for _, o := range m.Outputs {
		if o.Brief != brief {
			continue
		}
		t := take{System: o.System, Take: o.Take, Model: o.ModelVersion, Note: o.Notes}
		switch o.Status {
		case "done", "generated":
			t.Status = "generated"
		case "failed":
			t.Status = "failed"
		default:
			continue
		}
		out = append(out, t)
	}
	return out
}
