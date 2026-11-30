"""Import the numbered Wikipedia table from a saved HTML snapshot (requires lxml)."""

import argparse
import json
import re
from pathlib import Path

from lxml import html


SOURCE = "https://en.wikipedia.org/wiki/List_of_national_highways_in_India"


def cell_text(cell):
    for citation in cell.xpath('.//sup[contains(@class, "reference")]'):
        citation.drop_tree()
    return " ".join(cell.text_content().split())


def named_places(description):
    # Junction wording can name a nearby place. Keep the raw description
    # alongside these candidates so proximity can be reviewed before mapping.
    description = description.split("|", 1)[0]
    description = re.sub(r"\(\s*(?:old\s+)?NH[^)]*\)", "", description, flags=re.I)
    description = re.sub(r"\bEluru Vijayawada\b", "Eluru, Vijayawada", description)
    places = []
    for part in re.split(r"[,;]|\s+(?:and|via)\s+", description):
        part = re.sub(r"^.*?\bnear\s+", "", part.strip(), flags=re.I)
        if not part or re.search(r"\b(?:NH\s*[- ]?\d|junction|border|section)\b", part, re.I):
            continue
        places.append(part)
    return list(dict.fromkeys(places))


def import_table(document):
    table, = document.xpath('//table[caption[contains(., "sorted by highway number")]]')
    highways = []
    primary = None
    for row in table.xpath(".//tr[td]"):
        cells = [cell_text(cell) for cell in row.xpath("./td")]
        match = re.fullmatch(r"NH\s*(\d+[A-Z]*)", cells[0])
        if match and len(cells) == 6 and not cells[1]:
            primary = number = match[1]
            description = cells[2]
        else:
            assert primary and len(cells) in (4, 5), cells
            number = re.sub(r"^NH\s*|\s+\(.*\)$", "", cells[0])
            description = cells[1]
        assert re.fullmatch(r"\d+[A-Z]*(?:/\d+[A-Z]*)?", number), cells
        highways.append({
            "number": number,
            "primaryNumber": primary,
            "routeDescription": description,
            "placeCandidates": named_places(description),
        })
    return highways


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("snapshot", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    revision = re.search(r"oldid=(\d+)", args.snapshot.read_text(encoding="utf-8"))
    assert revision, "Expected a Wikipedia HTML snapshot with a revision ID"
    highways = import_table(html.parse(str(args.snapshot)))
    for number in ("16", "65"):
        assert any(row["number"] == number and "Vijayawada" in row["placeCandidates"]
                   for row in highways)
    data = {
        "source": f"{SOURCE}?oldid={revision[1]}",
        "license": "https://creativecommons.org/licenses/by-sa/4.0/",
        "notes": "One record per table row. Repeated numbers are preserved. Place candidates are extracted from the table wording and may include nearby junctions or omit unlisted places.",
        "highways": highways,
    }
    args.output.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
