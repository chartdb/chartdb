import type { LanguageMetadata } from '../types';

export const sv = {
    translation: {
        editor_sidebar: {
            new_diagram: 'Nytt',
            browse: 'Öppna',
            tables: 'Tabeller',
            refs: 'Referenser',
            dependencies: 'Beroenden',
            custom_types: 'Egna typer',
            visuals: 'Visuellt',
        },
        menu: {
            actions: {
                actions: 'Åtgärder',
                new: 'Nytt...',
                browse: 'Alla databaser...',
                save: 'Spara',
                import: 'Importera',
                export_sql: 'Exportera SQL',
                export_as: 'Exportera som',
                delete_diagram: 'Ta bort',
            },
            edit: {
                edit: 'Redigera',
                undo: 'Ångra',
                redo: 'Gör om',
                clear: 'Rensa',
            },
            view: {
                view: 'Visa',
                show_sidebar: 'Visa sidopanel',
                hide_sidebar: 'Dölj sidopanel',
                hide_cardinality: 'Dölj kardinalitet',
                show_cardinality: 'Visa kardinalitet',
                hide_field_attributes: 'Dölj fältattribut',
                show_field_attributes: 'Visa fältattribut',
                zoom_on_scroll: 'Zooma vid rullning',
                show_views: 'Databasvyer',
                theme: 'Tema',
                show_dependencies: 'Visa beroenden',
                hide_dependencies: 'Dölj beroenden',
                show_minimap: 'Visa minikarta',
                hide_minimap: 'Dölj minikarta',
            },
            backup: {
                backup: 'Säkerhetskopia',
                export_diagram: 'Exportera diagram',
                restore_diagram: 'Återställ diagram',
            },
            help: {
                help: 'Hjälp',
                docs_website: 'Dokumentation',
                join_discord: 'Gå med på Discord',
            },
        },

        delete_diagram_alert: {
            title: 'Ta bort diagram',
            description:
                'Den här åtgärden går inte att ångra. Diagrammet kommer att tas bort permanent.',
            cancel: 'Avbryt',
            delete: 'Ta bort',
        },

        clear_diagram_alert: {
            title: 'Rensa diagram',
            description:
                'Den här åtgärden går inte att ångra. All data i diagrammet kommer att tas bort permanent.',
            cancel: 'Avbryt',
            clear: 'Rensa',
        },

        reorder_diagram_alert: {
            title: 'Ordna diagram automatiskt',
            description:
                'Den här åtgärden ordnar om alla tabeller i diagrammet. Vill du fortsätta?',
            reorder: 'Ordna automatiskt',
            cancel: 'Avbryt',
        },

        copy_to_clipboard_toast: {
            unsupported: {
                title: 'Kopiering misslyckades',
                description: 'Urklipp stöds inte.',
            },
            failed: {
                title: 'Kopiering misslyckades',
                description: 'Något gick fel. Försök igen.',
            },
        },

        theme: {
            system: 'System',
            light: 'Ljust',
            dark: 'Mörkt',
        },

        zoom: {
            on: 'På',
            off: 'Av',
        },

        last_saved: 'Senast sparad',
        saved: 'Sparat',
        loading_diagram: 'Läser in diagram...',
        deselect_all: 'Avmarkera alla',
        select_all: 'Markera alla',
        clear: 'Rensa',
        show_more: 'Visa mer',
        show_less: 'Visa mindre',
        copy_to_clipboard: 'Kopiera till urklipp',
        copied: 'Kopierat!',

        side_panel: {
            view_all_options: 'Visa alla alternativ...',
            tables_section: {
                tables: 'Tabeller',
                add_table: 'Lägg till tabell',
                add_view: 'Lägg till vy',
                filter: 'Filtrera',
                collapse: 'Fäll ihop alla',
                clear: 'Rensa filter',
                no_results: 'Inga tabeller matchade ditt filter.',
                show_list: 'Visa tabellista',
                show_dbml: 'Visa DBML-redigerare',
                all_hidden: 'Alla tabeller är dolda',
                show_all: 'Visa alla',

                table: {
                    fields: 'Fält',
                    nullable: 'Kan vara null?',
                    primary_key: 'Primärnyckel',
                    indexes: 'Index',
                    check_constraints: 'Kontrollvillkor',
                    comments: 'Kommentarer',
                    no_comments: 'Inga kommentarer',
                    add_field: 'Lägg till fält',
                    add_index: 'Lägg till index',
                    add_check: 'Lägg till kontrollvillkor',
                    index_select_fields: 'Välj fält',
                    no_types_found: 'Inga typer hittades',
                    field_name: 'Namn',
                    field_type: 'Typ',
                    field_actions: {
                        title: 'Fältattribut',
                        unique: 'Unikt',
                        auto_increment: 'Automatisk uppräkning',
                        character_length: 'Maxlängd',
                        precision: 'Precision',
                        scale: 'Skala',
                        comments: 'Kommentarer',
                        no_comments: 'Inga kommentarer',
                        default_value: 'Standardvärde',
                        no_default: 'Inget standardvärde',
                        delete_field: 'Ta bort fält',
                    },
                    index_actions: {
                        title: 'Indexattribut',
                        name: 'Namn',
                        unique: 'Unikt',
                        index_type: 'Indextyp',
                        delete_index: 'Ta bort index',
                    },
                    check_constraint_actions: {
                        title: 'Kontrollvillkor',
                        expression: 'Uttryck',
                        delete: 'Ta bort kontrollvillkor',
                    },
                    table_actions: {
                        title: 'Tabellåtgärder',
                        change_schema: 'Byt schema',
                        add_field: 'Lägg till fält',
                        add_index: 'Lägg till index',
                        duplicate_table: 'Duplicera tabell',
                        delete_table: 'Ta bort tabell',
                    },
                },
                empty_state: {
                    title: 'Inga tabeller',
                    description: 'Skapa en tabell för att komma igång',
                },
            },
            refs_section: {
                refs: 'Referenser',
                filter: 'Filtrera',
                collapse: 'Fäll ihop alla',
                add_relationship: 'Lägg till relation',
                relationships: 'Relationer',
                dependencies: 'Beroenden',
                relationship: {
                    relationship: 'Relation',
                    primary: 'Primärtabell',
                    foreign: 'Relaterad tabell',
                    cardinality: 'Kardinalitet',
                    delete_relationship: 'Ta bort',
                    switch_tables: 'Växla tabeller',
                    relationship_actions: {
                        title: 'Åtgärder',
                        delete_relationship: 'Ta bort',
                    },
                },
                dependency: {
                    dependency: 'Beroende',
                    table: 'Tabell',
                    dependent_table: 'Beroende vy',
                    delete_dependency: 'Ta bort',
                    dependency_actions: {
                        title: 'Åtgärder',
                        delete_dependency: 'Ta bort',
                    },
                },
                empty_state: {
                    title: 'Inga relationer',
                    description: 'Skapa en relation för att komma igång',
                },
            },

            areas_section: {
                areas: 'Områden',
                add_area: 'Lägg till område',
                filter: 'Filtrera',
                clear: 'Rensa filter',
                no_results: 'Inga områden matchade ditt filter.',

                area: {
                    area_actions: {
                        title: 'Områdesåtgärder',
                        edit_name: 'Byt namn',
                        delete_area: 'Ta bort område',
                    },
                },
                empty_state: {
                    title: 'Inga områden',
                    description: 'Skapa ett område för att komma igång',
                },
            },

            visuals_section: {
                visuals: 'Visuellt',
                tabs: {
                    areas: 'Områden',
                    notes: 'Anteckningar',
                },
            },

            notes_section: {
                filter: 'Filtrera',
                add_note: 'Lägg till anteckning',
                no_results: 'Inga anteckningar hittades',
                clear: 'Rensa filter',
                empty_state: {
                    title: 'Inga anteckningar',
                    description:
                        'Skapa en anteckning för att lägga till textkommentarer på arbetsytan',
                },
                note: {
                    empty_note: 'Tom anteckning',
                    note_actions: {
                        title: 'Anteckningsåtgärder',
                        edit_content: 'Redigera innehåll',
                        delete_note: 'Ta bort anteckning',
                    },
                },
            },

            custom_types_section: {
                custom_types: 'Egna typer',
                filter: 'Filtrera',
                clear: 'Rensa filter',
                no_results: 'Inga egna typer matchade ditt filter.',
                new_type: 'Ny typ',
                empty_state: {
                    title: 'Inga egna typer',
                    description:
                        'Egna typer visas här när de finns i din databas',
                },
                custom_type: {
                    kind: 'Typ',
                    enum_values: 'Enum-värden',
                    composite_fields: 'Fält',
                    no_fields: 'Inga fält definierade',
                    no_values: 'Inga enum-värden definierade',
                    field_name_placeholder: 'Fältnamn',
                    field_type_placeholder: 'Välj typ',
                    add_field: 'Lägg till fält',
                    no_fields_tooltip: 'Inga fält definierade för denna typ',
                    custom_type_actions: {
                        title: 'Åtgärder',
                        highlight_fields: 'Markera fält',
                        clear_field_highlight: 'Rensa markering',
                        delete_custom_type: 'Ta bort',
                    },
                    delete_custom_type: 'Ta bort typ',
                },
            },
        },

        toolbar: {
            zoom_in: 'Zooma in',
            zoom_out: 'Zooma ut',
            save: 'Spara',
            show_all: 'Visa alla',
            undo: 'Ångra',
            redo: 'Gör om',
            reorder_diagram: 'Ordna diagram automatiskt',
            highlight_overlapping_tables: 'Markera överlappande tabeller',
            clear_custom_type_highlight: 'Rensa markering för "{{typeName}}"',
            custom_type_highlight_tooltip:
                'Markerar "{{typeName}}" – klicka för att rensa',
            filter: 'Filtrera tabeller',
        },

        new_diagram_dialog: {
            database_selection: {
                title: 'Vilken databas använder du?',
                description:
                    'Varje databas har sina egna funktioner och möjligheter.',
                check_examples_long: 'Visa exempel',
                check_examples_short: 'Exempel',
            },

            import_database: {
                title: 'Importera din databas',
                database_edition: 'Databasutgåva:',
                step_1: 'Kör det här skriptet i din databas:',
                step_2: 'Klistra in skriptresultatet i det här fönstret →',
                script_results_placeholder: 'Klistra in skriptresultat här...',
                ssms_instructions: {
                    button_text: 'SSMS-instruktioner',
                    title: 'Instruktioner',
                    step_1: 'Gå till Tools > Options > Query Results > SQL Server.',
                    step_2: 'Om du använder "Results to Grid", ändra Maximum Characters Retrieved for Non-XML data (sätt till 9999999).',
                },
                instructions_link: 'Behöver du hjälp? Se hur du gör',
                check_script_result: 'Kontrollera skriptresultat',
            },

            cancel: 'Avbryt',
            import_from_file: 'Importera från fil',
            back: 'Tillbaka',
            empty_diagram: 'Tom databas',
            continue: 'Fortsätt',
            import: 'Importera',
        },

        open_diagram_dialog: {
            title: 'Öppna databas',
            description: 'Välj ett diagram att öppna från listan nedan.',
            table_columns: {
                name: 'Namn',
                created_at: 'Skapad',
                last_modified: 'Senast ändrad',
                tables_count: 'Tabeller',
            },
            cancel: 'Avbryt',
            open: 'Öppna',
            new_database: 'Ny databas',

            diagram_actions: {
                open: 'Öppna',
                duplicate: 'Duplicera',
                delete: 'Ta bort',
            },
        },

        export_sql_dialog: {
            title: 'Exportera SQL',
            description:
                'Exportera ditt diagramschema som {{databaseType}}-skript',
            close: 'Stäng',
            loading: {
                text: 'AI genererar SQL för {{databaseType}}...',
                description: 'Detta tar upp till 30 sekunder.',
            },
            error: {
                message:
                    'Kunde inte generera SQL-skript. Försök igen senare eller <0>kontakta oss</0>.',
                description:
                    'Du kan använda din OPENAI_TOKEN, se manualen <0>här</0>.',
            },
        },

        create_relationship_dialog: {
            title: 'Skapa relation',
            primary_table: 'Primärtabell',
            primary_field: 'Primärfält',
            referenced_table: 'Refererad tabell',
            referenced_field: 'Refererat fält',
            primary_table_placeholder: 'Välj tabell',
            primary_field_placeholder: 'Välj fält',
            referenced_table_placeholder: 'Välj tabell',
            referenced_field_placeholder: 'Välj fält',
            no_tables_found: 'Inga tabeller hittades',
            no_fields_found: 'Inga fält hittades',
            create: 'Skapa',
            cancel: 'Avbryt',
        },

        import_database_dialog: {
            title: 'Importera till aktuellt diagram',
            override_alert: {
                title: 'Importera databas',
                content: {
                    alert: 'Att importera det här diagrammet påverkar befintliga tabeller och relationer.',
                    new_tables:
                        'Nya tabeller som läggs till: <bold>{{newTablesNumber}}</bold>.',
                    new_relationships:
                        'Nya relationer som skapas: <bold>{{newRelationshipsNumber}}</bold>.',
                    tables_override:
                        'Tabeller som skrivs över: <bold>{{tablesOverrideNumber}}</bold>.',
                    proceed: 'Vill du fortsätta?',
                },
                import: 'Importera',
                cancel: 'Avbryt',
            },
        },

        export_image_dialog: {
            title: 'Exportera bild',
            description: 'Välj skalfaktor för export:',
            scale_1x: '1x (låg kvalitet)',
            scale_2x: '2x (normal kvalitet)',
            scale_4x: '4x (bästa kvalitet)',
            cancel: 'Avbryt',
            export: 'Exportera',
            advanced_options: 'Avancerade alternativ',
            pattern: 'Inkludera bakgrundsmönster',
            pattern_description: 'Lägg till ett diskret rutnät i bakgrunden.',
            transparent: 'Transparent bakgrund',
            transparent_description: 'Ta bort bakgrundsfärgen från bilden.',
            large_svg_warning:
                'Stort diagram: SVG-export kan ta en liten stund.',
        },

        new_table_schema_dialog: {
            title: 'Välj schema',
            description:
                'Flera scheman visas just nu. Välj ett för den nya tabellen.',
            cancel: 'Avbryt',
            confirm: 'Bekräfta',
        },

        update_table_schema_dialog: {
            title: 'Byt schema',
            description: 'Ändra schema för tabellen "{{tableName}}"',
            cancel: 'Avbryt',
            confirm: 'Byt',
        },

        create_table_schema_dialog: {
            title: 'Skapa nytt schema',
            description:
                'Inga scheman finns ännu. Skapa ditt första schema för att organisera dina tabeller.',
            create: 'Skapa',
            cancel: 'Avbryt',
        },

        star_us_dialog: {
            title: 'Hjälp oss bli bättre!',
            description:
                'Vill du ge oss en stjärna på GitHub? Det är bara ett klick bort!',
            close: 'Inte nu',
            confirm: 'Självklart!',
        },
        export_diagram_dialog: {
            title: 'Exportera diagram',
            description: 'Välj exportformat:',
            format_json: 'JSON',
            cancel: 'Avbryt',
            export: 'Exportera',
            error: {
                title: 'Kunde inte exportera diagram',
                description:
                    'Något gick fel. Behöver du hjälp? support@chartdb.io',
            },
        },

        import_diagram_dialog: {
            title: 'Importera diagram',
            description: 'Importera ett diagram från en JSON-fil.',
            cancel: 'Avbryt',
            import: 'Importera',
            error: {
                title: 'Kunde inte importera diagram',
                description:
                    'JSON-filen för diagrammet är ogiltig. Kontrollera JSON-innehållet och försök igen. Behöver du hjälp? support@chartdb.io',
            },
        },

        import_dbml_dialog: {
            example_title: 'Importera exempel-DBML',
            title: 'Importera DBML',
            description: 'Importera ett databasschema i DBML-format.',
            import: 'Importera',
            cancel: 'Avbryt',
            skip_and_empty: 'Hoppa över och skapa tomt',
            show_example: 'Visa exempel',
            error: {
                title: 'Kunde inte importera DBML',
                description: 'Kunde inte tolka DBML. Kontrollera syntaxen.',
            },
        },
        relationship_type: {
            one_to_one: 'En till en',
            one_to_many: 'En till många',
            many_to_one: 'Många till en',
            many_to_many: 'Många till många',
        },

        canvas_context_menu: {
            new_table: 'Ny tabell',
            new_view: 'Ny vy',
            new_relationship: 'Ny relation',
            new_area: 'Nytt område',
            new_note: 'Ny anteckning',
        },

        table_node_context_menu: {
            edit_table: 'Redigera tabell',
            duplicate_table: 'Duplicera tabell',
            delete_table: 'Ta bort tabell',
            add_relationship: 'Lägg till relation',
            move_to_area: 'Flytta till område',
            no_area: 'Inget område',
        },

        canvas: {
            all_tables_hidden: 'Alla tabeller är dolda',
            show_all_tables: 'Visa alla',
        },

        canvas_filter: {
            title: 'Filtrera tabeller',
            search_placeholder: 'Sök tabeller...',
            group_by_schema: 'Gruppera efter schema',
            group_by_area: 'Gruppera efter område',
            no_tables_found: 'Inga tabeller hittades',
            empty_diagram_description: 'Skapa en tabell för att komma igång',
            no_tables_description:
                'Prova att justera din sökning eller ditt filter',
            clear_filter: 'Rensa filter',
        },

        snap_to_grid_tooltip: 'Fäst mot rutnät (håll ner {{key}})',

        tool_tips: {
            double_click_to_edit: 'Dubbelklicka för att redigera',
        },

        language_select: {
            change_language: 'Språk',
        },

        on: 'På',
        off: 'Av',
    },
};

export const svMetadata: LanguageMetadata = {
    name: 'Swedish',
    nativeName: 'Svenska',
    code: 'sv',
};
