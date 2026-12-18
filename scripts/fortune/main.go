// Build transparent text layers with ZeroBot's original sakura.ttf and gg version.
// Layout reference: FloatTech/ZeroBot-Plugin, plugin/fortune/fortune.go (5e3115dd).
package main

import (
	"archive/zip"
	"encoding/json"
	"fmt"
	"image"
	"image/png"
	"io"
	"log"
	"os"
	"path/filepath"
	"strings"

	"github.com/FloatTech/gg"
)

type card struct{ Title, Content string }

func check(err error) {
	if err != nil {
		log.Fatal(err)
	}
}

func loadFont(path string) []byte {
	z, err := zip.OpenReader(path)
	check(err)
	defer z.Close()
	for _, f := range z.File {
		if strings.HasSuffix(f.Name, "/Font/sakura.ttf") || f.Name == "Font/sakura.ttf" {
			src, err := f.Open()
			check(err)
			defer src.Close()
			data, err := io.ReadAll(src)
			check(err)
			return data
		}
	}
	log.Fatal("Font/sakura.ttf missing from archive")
	return nil
}

func main() {
	if len(os.Args) != 2 {
		log.Fatal("go run . <zbpdata-main.zip>")
	}
	data, err := os.ReadFile("../../src/packs/fortune.json")
	check(err)
	var cards []card
	check(json.Unmarshal(data, &cards))
	font := loadFont(os.Args[1])
	const dst = "../../public/fortune"
	check(os.MkdirAll(dst, 0755))
	// Offset the original 480px coordinate space by whole pixels. Preserve gg's
	// fractional baselines and MeasureString metrics rather than browser metrics.
	const left, top = 50, 60
	title := gg.NewContext(180, 380)
	body := gg.NewContext(180, 380)
	check(title.ParseFontFace(font, 45))
	check(body.ParseFontFace(font, 23))
	dx, dy := body.MeasureString("测")
	dx += 10
	dy += 10
	fmt.Printf("advance %.2f, line height %.2f\n", dx, dy)
	for i, c := range cards {
		title.SetRGBA(0, 0, 0, 0)
		title.Clear()
		body.SetRGBA(0, 0, 0, 0)
		body.Clear()
		title.SetRGB(1, 1, 1)
		body.SetRGB(0, 0, 0)
		width, _ := title.MeasureString(c.Title)
		title.DrawString(c.Title, 140-width/2-left, 112-top)
		text := []rune(c.Content)
		columns := (len(text) + 8) / 9
		length := 9
		if columns == 2 {
			length = (len(text) + 1) / 2
		}
		for j, ch := range text {
			col, row := j/length, j%length
			count := min(length, len(text)-col*length)
			if columns == 2 {
				if col == 1 {
					row += 9 - count
				}
				count = 9
			}
			x := 115 + (float64(columns)/2-float64(col))*dx
			y := 320 + (float64(row)-float64(count)/2)*dy
			body.DrawString(string(ch), x-left, y-top)
		}
		title.DrawImage(body.Image(), 0, 0)
		path := filepath.Join(dst, fmt.Sprintf("%d.png", i))
		check(save(path, title.Image()))
	}
	fmt.Printf("Wrote %d text layers\n", len(cards))
}

func save(path string, img image.Image) error {
	f, err := os.Create(path)
	if err != nil {
		return err
	}
	if err = png.Encode(f, img); err != nil {
		f.Close()
		return err
	}
	return f.Close()
}
