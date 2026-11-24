#include <stdint.h>
#include <stdio.h>
#include "ringBuffers.h"

//unsigned - only positive numbers

int main() {

    //using stdint
    int16_t  x = 5 + 70000; //its 70005 - 65536 overflow full lap -> -32k into +
    int16_t  h = 5 + 40000; // 40005 - 65536 wraps into negative lap to +32k and -
    int16_t v = 2;

    //chars
    //manual memory
    char flight[3] = {0}; // {0} - array reset
    flight[0] = 'A';
    flight[1] = 'B';
    flight[2] = '\0'; // \0 sing of string end

    //static char - only read
    const char plane[] = "boeing767";
    const char flight_number[3] = "54"; //last one for \0

    //in C " " - is string - pointer to string array and '' is single symbol



    printf("%d \n", x);
    printf("%d \n", h);
    printf("%d\n", v+70000); //promoted to 32 bit - dont use!
    printf("%s\n", flight);
    printf("%s\n", plane);
    printf("%s\n", flight_number);

    //--------------

    //volatile - telling the compiler to not optimasiation this variable bcs it could be changes though another actions
    //regular variables are being optimationsn by cashe, the compiler base that only this code in this thread have impact on the variables while volatile says that another threads have impact

    struct location { //every variables has its own space in memory
        int8_t lat;
        int8_t lon;
        int8_t alt;
    };

    struct location loc = {0,10,20}; // new struct object with its own memory


    //union hardlhy seems, all share exact memory, variables and types can overlaps



    counter(); //1
    counter(); //2
    counter(); //3 
    //normal variable would be //1 //1 //1 beacuse it would be overlap (recreated) by calling func

    //bridges in C
    //we have register which is 32 switches
    // always use U while moving bits cuz withoout it the systeam can write it like number (int)
    //reg |= (1U << 5) - set bit 5 to 1 - OR
    //reg &= ~(1U << 5) - set bit 5 to zero - and with negation
    //reg ^= (1U << 5) - switch bit to opposite state - XOR

    uint8_t exampleData[5]; //array length of 5
    circ_buff_t myBuffor = {
        .buffer = exampleData,
        .head = 0,
        .tail = 0,
        .maxlen = 5
    };


    circ_buff_push(&myBuffor, 42);
    circ_buff_push(&myBuffor, 52);
    return 0;
}


//static - using inside functions before variable its goes to static memory .data ro .bss  and keeps its value - and its only seen in this exact functions
void counter() {
    static int x = 0;
    x++;
}

//static in the declaring of functions tells compiler that this function will only be used in this file (normal function can be called in another file)
static void printer() {
    printf("%s","printer");
}