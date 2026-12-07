package repository

import (
	"context"
	"strings"
	"testing"
)

func TestGetLabScenarios_20CompleteLabs(t *testing.T) {
	repo := NewInMemLabRepository()
	labs, err := repo.ListScenarios(context.Background())
	if err != nil {
		t.Fatalf("ListScenarios failed: %v", err)
	}

	if len(labs) != 20 {
		t.Fatalf("expected 20 VRP lab scenarios, got %d", len(labs))
	}

	requiredIDs := map[string]bool{
		"lab-vlan-trunk":            false,
		"lab-svi-routing":           false,
		"lab-ospf-area":             false,
		"lab-acl-nat":               false,
		"lab-vrrp-gateway":          false,
		"lab-dhcp-pool":             false,
		"lab-eth-trunk":             false,
		"lab-mstp-edge":             false,
		"lab-router-on-stick":       false,
		"lab-float-bfd":             false,
		"lab-bgp-import":            false,
		"lab-usg-firewall":          false,
		"lab-tshoot-ospf-vlan":      false,
		"lab-ipv6-ospfv3":           false,
		"lab-l2-security":           false,
		"lab-ospf-nssa-summary":     false,
		"lab-dhcp-relay-vrrp-track": false,
		"lab-wlan-capwap":           false,
		"lab-ssh-aaa":               false,
		"lab-ipsec-vpn":             false,
	}

	seen := make(map[string]bool)
	for _, lab := range labs {
		if lab.ID == "" || lab.Title == "" || lab.DeviceName == "" {
			t.Fatalf("lab has empty metadata: %+v", lab)
		}
		if seen[lab.ID] {
			t.Fatalf("duplicate lab ID: %s", lab.ID)
		}
		seen[lab.ID] = true
		if _, ok := requiredIDs[lab.ID]; ok {
			requiredIDs[lab.ID] = true
		}
		if len(lab.Checkpoints) < 2 {
			t.Errorf("lab %s has too few checkpoints: %d", lab.ID, len(lab.Checkpoints))
		}
		if len(lab.ReferenceSolution) < 3 {
			t.Errorf("lab %s has too short reference solution: %d", lab.ID, len(lab.ReferenceSolution))
		}
		for _, cp := range lab.Checkpoints {
			if cp.ID == "" || cp.Title == "" || cp.TargetKey == "" {
				t.Errorf("lab %s has invalid checkpoint: %+v", lab.ID, cp)
			}
		}
	}

	for id, found := range requiredIDs {
		if !found {
			t.Errorf("missing required lab scenario: %s", id)
		}
	}

	// Verify troubleshooting lab explicitly exercises display + undo
	var tshootFound bool
	for _, lab := range labs {
		if lab.ID == "lab-tshoot-ospf-vlan" {
			tshootFound = true
			joined := strings.ToLower(strings.Join(lab.ReferenceSolution, "\n"))
			if !strings.Contains(joined, "display ") {
				t.Errorf("troubleshooting lab reference solution must start with a display diagnostic command")
			}
			if !strings.Contains(joined, "undo network") {
				t.Errorf("troubleshooting lab reference solution must exercise undo network")
			}
		}
	}
	if !tshootFound {
		t.Fatalf("troubleshooting lab lab-tshoot-ospf-vlan not found")
	}
}
